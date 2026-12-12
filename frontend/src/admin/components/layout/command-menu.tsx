"use client";

import { CornerDownLeft, FileText, Map, Plus, Search, Sparkles, type LucideIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { Dialog } from "radix-ui";
import { useEffect, useMemo, useRef, useState } from "react";
import { useCollection } from "@/admin/lib/content/hooks";
import { cn } from "@/admin/lib/cn";
import { NAV_GROUPS } from "./nav-items";

interface Command {
  id: string;
  label: string;
  group: string;
  href: string;
  icon: LucideIcon;
  hint?: string;
  keywords?: string;
}

const QUICK_ACTIONS: Command[] = [
  { id: "new-service", label: "New service", group: "Create", href: "/admin/services/new", icon: Plus },
  { id: "new-tour", label: "New tour", group: "Create", href: "/admin/tours/new", icon: Plus },
  { id: "new-faq", label: "New FAQ", group: "Create", href: "/admin/faqs/new", icon: Plus },
  { id: "new-redirect", label: "New redirect", group: "Create", href: "/admin/seo/redirects?new=1", icon: Plus, keywords: "301" },
];

/** True on Apple keyboards, where the shortcut is ⌘K instead of Ctrl+K. */
function isMac() {
  return typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);
}

export function useCommandShortcut(onOpen: () => void) {
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onOpen();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onOpen]);
}

export function shortcutLabel() {
  return isMac() ? "⌘K" : "Ctrl K";
}

/** Search box that jumps to any admin screen, record or quick action. Opens with ⌘K / Ctrl+K. */
export function CommandMenu({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);
  const pages = useCollection("pages");
  const services = useCollection("services");
  const tours = useCollection("tours");

  const commands = useMemo<Command[]>(() => {
    const screens = NAV_GROUPS.flatMap((group) =>
      group.items.map((item) => ({
        id: item.href,
        label: item.label,
        group: "Go to",
        href: item.href,
        icon: item.icon,
        hint: item.description,
        keywords: `${group.label} ${item.keywords ?? ""}`,
      })),
    );
    const records: Command[] = [
      ...(pages.data ?? []).map((page) => ({ id: page.id, label: page.name, group: "Pages", href: `/admin/pages/${page.id}`, icon: FileText, hint: page.path })),
      ...(services.data ?? []).map((service) => ({ id: service.id, label: service.title.en, group: "Services", href: `/admin/services/${service.id}`, icon: Sparkles, hint: `/services/${service.slug}` })),
      ...(tours.data ?? []).map((tour) => ({ id: tour.id, label: tour.title.en, group: "Tours", href: `/admin/tours/${tour.id}`, icon: Map, hint: tour.duration.en })),
    ];
    return [...screens, ...QUICK_ACTIONS, ...records];
  }, [pages.data, services.data, tours.data]);

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return commands.filter((command) => command.group === "Go to" || command.group === "Create");
    return commands
      .filter((command) => `${command.label} ${command.hint ?? ""} ${command.keywords ?? ""} ${command.group}`.toLowerCase().includes(needle))
      .slice(0, 30);
  }, [commands, query]);

  // Keep the highlighted row inside the results and in view.
  const index = Math.min(active, Math.max(results.length - 1, 0));
  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${index}"]`)?.scrollIntoView({ block: "nearest" });
  }, [index]);

  function run(command: Command) {
    onOpenChange(false);
    setQuery("");
    router.push(command.href);
  }

  let lastGroup = "";

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) setQuery("");
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px]" />
        <Dialog.Content
          className="fixed top-[12svh] left-1/2 z-50 w-[min(38rem,calc(100vw-2rem))] -translate-x-1/2 overflow-hidden rounded-2xl border border-border bg-surface shadow-pop"
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setActive((value) => Math.min(value + 1, results.length - 1));
            } else if (event.key === "ArrowUp") {
              event.preventDefault();
              setActive((value) => Math.max(value - 1, 0));
            } else if (event.key === "Enter" && results[index]) {
              event.preventDefault();
              run(results[index]);
            }
          }}
        >
          <Dialog.Title className="sr-only">Search the admin</Dialog.Title>
          <Dialog.Description className="sr-only">Type to find a screen, page, service or tour. Use the arrow keys and Enter.</Dialog.Description>
          <div className="flex items-center gap-3 border-b border-border px-4">
            <Search aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
            <input
              autoFocus
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActive(0);
              }}
              placeholder="Search screens, pages, services, tours…"
              aria-label="Search the admin"
              aria-controls="command-results"
              className="h-14 w-full bg-transparent text-[0.9375rem] text-foreground outline-none placeholder:text-muted-foreground"
            />
            <kbd className="rounded-md border border-border px-1.5 py-0.5 text-[0.65rem] font-semibold text-muted-foreground">Esc</kbd>
          </div>
          <ul id="command-results" ref={listRef} role="listbox" aria-label="Results" className="max-h-[60svh] overflow-y-auto p-2">
            {results.length === 0 && <li className="px-3 py-10 text-center text-sm text-muted-foreground">Nothing matches “{query}”.</li>}
            {results.map((command, position) => {
              const heading = command.group !== lastGroup ? command.group : null;
              lastGroup = command.group;
              const selected = position === index;
              const Icon = command.icon;
              return (
                <li key={`${command.group}-${command.id}`} role="presentation">
                  {heading && <p className="px-3 pt-3 pb-1.5 text-[0.65rem] font-bold tracking-[0.12em] text-muted-foreground uppercase">{heading}</p>}
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected}
                    data-index={position}
                    onMouseMove={() => setActive(position)}
                    onClick={() => run(command)}
                    className={cn(
                      "flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-start text-sm transition-colors",
                      selected ? "bg-primary-soft text-foreground" : "text-foreground",
                    )}
                  >
                    <Icon aria-hidden="true" className={cn("size-4 shrink-0", selected ? "text-primary" : "text-muted-foreground")} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{command.label}</span>
                      {command.hint && <span className="block truncate text-xs text-muted-foreground">{command.hint}</span>}
                    </span>
                    {selected && <CornerDownLeft aria-hidden="true" className="size-3.5 text-muted-foreground rtl:-scale-x-100" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
