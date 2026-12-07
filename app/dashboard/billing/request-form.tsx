"use client";

import { useActionState } from "react";
import { requestPlan } from "@/app/actions/workspace";
import type { Plan } from "@/lib/types";

export function RequestPlanForm({ plans, disabled }: { plans: Plan[]; disabled: boolean }) {
  const [state, action, pending] = useActionState(requestPlan, undefined);

  if (disabled && !state?.success) {
    return <p className="rounded-xl border border-amber-300/25 bg-amber-400/10 p-4 text-sm text-amber-100">You have a pending request. We will contact you shortly.</p>;
  }

  return (
    <form action={action} className="space-y-4">
      <div>
        <label className="label" htmlFor="plan">Plan</label>
        <select id="plan" name="plan" className="input" required>
          {plans.map((p) => (
            <option key={p.tier} value={p.tier}>
              {p.name} — ${p.priceUsd}/month
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="message">Message (optional)</label>
        <textarea id="message" name="message" rows={3} maxLength={500} className="input h-auto py-2.5" placeholder="Preferred payment method, billing details…" />
      </div>
      {state?.error && <p className="text-sm text-rose-300">{state.error}</p>}
      {state?.success && <p className="text-sm text-emerald-300">{state.success}</p>}
      <button disabled={pending || Boolean(state?.success)} className="btn-primary h-11 w-full">
        {pending ? "Sending…" : "Request plan change"}
      </button>
    </form>
  );
}
