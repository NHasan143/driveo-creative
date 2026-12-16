"use client";

import { createContext, useContext, type ReactNode } from "react";
import { cn } from "@/admin/lib/cn";

interface EditorTabsContextValue {
  tab: string;
  setTab: (tab: string) => void;
}

const EditorTabsContext = createContext<EditorTabsContextValue | null>(null);

/** Lets panels outside the tabs (e.g. the SEO checks) switch to the tab holding a field. */
export function useEditorTabs() {
  return useContext(EditorTabsContext);
}

interface EditorTabsProps {
  tabs: { id: string; label: string; badge?: ReactNode }[];
  tab: string;
  onTabChange: (tab: string) => void;
  children: ReactNode;
}

/**
 * Tabs for an editor (Content · SEO · …). Every panel stays mounted, so all
 * fields keep their values and validation while hidden.
 */
export function EditorTabs({ tabs, tab, onTabChange, children }: EditorTabsProps) {
  return (
    <EditorTabsContext.Provider value={{ tab, setTab: onTabChange }}>
      <div role="tablist" aria-label="Editor sections" className="flex gap-1 border-b border-border">
        {tabs.map((item) => {
          const active = item.id === tab;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`tab-${item.id}`}
              aria-selected={active}
              aria-controls={`panel-${item.id}`}
              onClick={() => onTabChange(item.id)}
              className={cn(
                "-mb-px flex cursor-pointer items-center gap-2 border-b-2 px-3.5 py-2.5 text-sm font-semibold transition-colors",
                active ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {item.label}
              {item.badge}
            </button>
          );
        })}
      </div>
      {children}
    </EditorTabsContext.Provider>
  );
}

export function EditorTabPanel({ id, children }: { id: string; children: ReactNode }) {
  const context = useEditorTabs();
  const hidden = context ? context.tab !== id : false;
  return (
    <div role="tabpanel" id={`panel-${id}`} aria-labelledby={`tab-${id}`} hidden={hidden} className="grid gap-6">
      {children}
    </div>
  );
}
