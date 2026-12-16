"use client";

import { ArrowRight, MoreHorizontal, Pencil, Plus, Signpost, Trash2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Dialog } from "radix-ui";
import { Suspense, useEffect, useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ApiPendingNotice } from "@/admin/components/content/api-pending";
import { Button, buttonClass } from "@/admin/components/ui/button";
import { ConfirmDialog } from "@/admin/components/ui/confirm-dialog";
import { Field } from "@/admin/components/ui/field";
import { Input, Select } from "@/admin/components/ui/input";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/admin/components/ui/menu";
import { Badge, Card, EmptyState, Skeleton, Switch } from "@/admin/components/ui/primitives";
import { ApiPendingError } from "@/admin/lib/content/repository";
import { useRedirects, useRemoveRedirect, useSaveRedirect } from "@/admin/lib/seo/hooks";
import { normalisePath, RedirectValidationError, validateRedirect } from "@/admin/lib/seo/store";
import type { Redirect, RedirectDraft } from "@/admin/lib/seo/types";
import { formatRelative } from "@/admin/lib/format";

const EMPTY: RedirectDraft = { from: "", to: "", type: 301, enabled: true, note: "" };

function RedirectDialog({
  open,
  onOpenChange,
  initial,
  all,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial: RedirectDraft;
  all: Redirect[];
}) {
  const save = useSaveRedirect();
  const [draft, setDraft] = useState<RedirectDraft>(initial);
  const [errors, setErrors] = useState<Partial<Record<"from" | "to", string>>>({});

  // Start from the chosen redirect every time the dialog opens.
  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDraft(initial);
      setErrors({});
    }
  }, [open, initial]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const problems = validateRedirect(draft, all);
    if (problems.length) {
      setErrors(Object.fromEntries(problems.map((problem) => [problem.field, problem.message])));
      return;
    }
    try {
      await save.mutateAsync(draft);
      toast.success(draft.id ? "Redirect updated" : "Redirect added", { description: `${normalisePath(draft.from)} → ${normalisePath(draft.to)}` });
      onOpenChange(false);
    } catch (error) {
      if (error instanceof RedirectValidationError) setErrors({ [error.field]: error.message });
      else toast.error("Couldn't save the redirect", { description: (error as Error).message });
    }
  }

  const set = <K extends keyof RedirectDraft>(key: K, value: RedirectDraft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
    if (key === "from" || key === "to") setErrors((current) => ({ ...current, [key]: undefined }));
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px]" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[min(32rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border bg-surface p-6 shadow-pop">
          <Dialog.Title className="text-base font-bold">{draft.id ? "Edit redirect" : "New redirect"}</Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted-foreground">
            Visitors and search engines opening the old address are sent to the new one. It applies in every language.
          </Dialog.Description>
          <form onSubmit={submit} noValidate className="mt-5 grid gap-4">
            <Field label="Old address" htmlFor="redirect-from" required error={errors.from} hint="A path on this site, e.g. /old-tours">
              <Input id="redirect-from" dir="ltr" value={draft.from} placeholder="/old-page" aria-invalid={errors.from ? true : undefined} onChange={(event) => set("from", event.target.value)} />
            </Field>
            <Field label="New address" htmlFor="redirect-to" required error={errors.to} hint="A path on this site (/tours) or a full https:// address">
              <Input id="redirect-to" dir="ltr" value={draft.to} placeholder="/tours" aria-invalid={errors.to ? true : undefined} onChange={(event) => set("to", event.target.value)} />
            </Field>
            <Field label="Type" htmlFor="redirect-type" hint="Permanent passes the old page's search ranking to the new one. Use temporary only for short-term moves.">
              <Select id="redirect-type" value={draft.type} onChange={(event) => set("type", Number(event.target.value) as 301 | 302)}>
                <option value={301}>Permanent (301)</option>
                <option value={302}>Temporary (302)</option>
              </Select>
            </Field>
            <Field label="Note" htmlFor="redirect-note" hint="Optional: why this redirect exists.">
              <Input id="redirect-note" value={draft.note} maxLength={140} onChange={(event) => set("note", event.target.value)} />
            </Field>
            <label className="flex cursor-pointer items-center justify-between gap-3">
              <span className="text-sm font-semibold">Active</span>
              <Switch label="Active" checked={draft.enabled} onCheckedChange={(checked) => set("enabled", checked)} />
            </label>
            <div className="mt-2 flex justify-end gap-2">
              <Dialog.Close className={buttonClass("secondary")}>Cancel</Dialog.Close>
              <Button type="submit" loading={save.isPending}>
                {draft.id ? "Save redirect" : "Add redirect"}
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** Follows the redirect list from a path, like a browser would, to show where it ends up. */
function trace(path: string, redirects: Redirect[]) {
  const steps = [normalisePath(path)];
  for (let hop = 0; hop < 6; hop += 1) {
    const next = redirects.find((redirect) => redirect.enabled && redirect.from === steps[steps.length - 1]);
    if (!next) break;
    if (steps.includes(next.to)) return { steps: [...steps, next.to], loop: true };
    steps.push(next.to);
  }
  return { steps, loop: false };
}

function RedirectTester({ redirects }: { redirects: Redirect[] }) {
  const [path, setPath] = useState("");
  const result = path.trim() ? trace(path, redirects) : null;
  return (
    <Card className="p-5">
      <Field label="Test an address" htmlFor="redirect-test" hint="See where a visitor would end up.">
        <Input id="redirect-test" dir="ltr" placeholder="/old-page" value={path} onChange={(event) => setPath(event.target.value)} />
      </Field>
      {result && (
        <p className="mt-3 flex flex-wrap items-center gap-1.5 text-xs font-semibold" dir="ltr">
          {result.steps.map((step, index) => (
            <span key={`${step}-${index}`} className="flex items-center gap-1.5">
              {index > 0 && <ArrowRight aria-hidden="true" className="size-3 text-muted-foreground" />}
              <span className="rounded bg-surface-muted px-1.5 py-0.5">{step}</span>
            </span>
          ))}
          {result.loop ? (
            <Badge tone="danger">Loop</Badge>
          ) : result.steps.length === 1 ? (
            <span className="text-muted-foreground">No redirect</span>
          ) : result.steps.length > 2 ? (
            <Badge tone="warning">Chain of {result.steps.length - 1}: point the first one straight at the last</Badge>
          ) : null}
        </p>
      )}
    </Card>
  );
}

function RedirectsManagerContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: redirects, isPending, error } = useRedirects();
  const save = useSaveRedirect();
  const remove = useRemoveRedirect();
  const [editing, setEditing] = useState<RedirectDraft | null>(searchParams.get("new") ? EMPTY : null);
  const [pendingDelete, setPendingDelete] = useState<Redirect | null>(null);

  const chains = useMemo(() => {
    const froms = new Set((redirects ?? []).filter((redirect) => redirect.enabled).map((redirect) => redirect.from));
    return new Set((redirects ?? []).filter((redirect) => redirect.enabled && froms.has(redirect.to)).map((redirect) => redirect.id));
  }, [redirects]);

  if (error instanceof ApiPendingError) return <ApiPendingNotice what="Redirects" />;

  function close() {
    setEditing(null);
    if (searchParams.get("new")) router.replace("/admin/seo/redirects");
  }

  return (
    <div className="grid gap-6">
      <div className="flex justify-end">
        <Button onClick={() => setEditing(EMPTY)}>
          <Plus aria-hidden="true" />
          New redirect
        </Button>
      </div>

      <Card className="overflow-hidden">
        {isPending ? (
          <div className="grid gap-3 p-5">
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
          </div>
        ) : !redirects?.length ? (
          <EmptyState
            icon={<Signpost />}
            title="No redirects yet"
            description="When a page moves or is removed, add a redirect so old links and search results still reach the right place."
            action={
              <Button onClick={() => setEditing(EMPTY)}>
                <Plus aria-hidden="true" />
                New redirect
              </Button>
            }
          />
        ) : (
          <ul className="divide-y divide-border">
            {redirects.map((redirect) => (
              <li key={redirect.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
                <span className="flex min-w-0 flex-1 flex-wrap items-center gap-2 text-sm font-semibold" dir="ltr">
                  <span className="truncate">{redirect.from}</span>
                  <ArrowRight aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
                  <span className="truncate text-primary">{redirect.to}</span>
                </span>
                <span className="flex items-center gap-2">
                  <Badge tone={redirect.type === 301 ? "primary" : "neutral"}>{redirect.type === 301 ? "Permanent" : "Temporary"}</Badge>
                  {!redirect.enabled && <Badge>Off</Badge>}
                  {chains.has(redirect.id) && <Badge tone="warning">Chain</Badge>}
                </span>
                <span className="hidden w-28 text-xs text-muted-foreground md:block">{formatRelative(redirect.updatedAt)}</span>
                <Menu>
                  <MenuTrigger asChild>
                    <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${redirect.from}`}>
                      <MoreHorizontal aria-hidden="true" />
                    </Button>
                  </MenuTrigger>
                  <MenuContent>
                    <MenuItem onSelect={() => setEditing(redirect)}>
                      <Pencil aria-hidden="true" /> Edit
                    </MenuItem>
                    <MenuItem
                      onSelect={async () => {
                        await save.mutateAsync({ ...redirect, enabled: !redirect.enabled });
                        toast.success(redirect.enabled ? "Redirect turned off" : "Redirect turned on");
                      }}
                    >
                      <Signpost aria-hidden="true" /> {redirect.enabled ? "Turn off" : "Turn on"}
                    </MenuItem>
                    <MenuSeparator />
                    <MenuItem tone="danger" onSelect={() => setPendingDelete(redirect)}>
                      <Trash2 aria-hidden="true" /> Delete
                    </MenuItem>
                  </MenuContent>
                </Menu>
                {redirect.note && <p className="basis-full text-xs text-muted-foreground">{redirect.note}</p>}
              </li>
            ))}
          </ul>
        )}
      </Card>

      {redirects && <RedirectTester redirects={redirects} />}

      <RedirectDialog open={Boolean(editing)} onOpenChange={(open) => !open && close()} initial={editing ?? EMPTY} all={redirects ?? []} />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        title="Delete this redirect?"
        description={<p>Visitors opening {pendingDelete?.from} will see a “page not found” error instead.</p>}
        confirmLabel="Delete redirect"
        busy={remove.isPending}
        onConfirm={async () => {
          if (!pendingDelete) return;
          await remove.mutateAsync(pendingDelete.id);
          setPendingDelete(null);
          toast.success("Redirect deleted");
        }}
      />
    </div>
  );
}

export function RedirectsManager() {
  // `?new=1` (from the command menu) is only known at request time.
  return (
    <Suspense fallback={<Skeleton className="h-40 rounded-xl" />}>
      <RedirectsManagerContent />
    </Suspense>
  );
}
