"use client";

import { useActionState } from "react";
import type { ActionResult } from "@/app/actions/auth";

/** Form bound to a server action that returns { ok } or { error }. */
export function ActionForm({
  action,
  submit,
  pendingLabel = "Please wait…",
  children,
  danger = false,
  hideOnSuccess = false,
  className = "space-y-4",
}: {
  action: (prev: ActionResult, formData: FormData) => Promise<ActionResult>;
  submit: string;
  pendingLabel?: string;
  children?: React.ReactNode;
  danger?: boolean;
  hideOnSuccess?: boolean;
  className?: string;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const done = Boolean(state?.ok) && hideOnSuccess;
  return (
    <form action={formAction} className={className}>
      {!done && children}
      {state?.error && <p className="rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">{state.error}</p>}
      {state?.ok && <p className="rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">{state.ok}</p>}
      {!done && (
        <button type="submit" disabled={pending} className={`${danger ? "btn-danger" : "btn-primary"} h-11 w-full`}>
          {pending ? pendingLabel : submit}
        </button>
      )}
    </form>
  );
}
