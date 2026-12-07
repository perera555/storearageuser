import type { Metadata } from "next";
import { api } from "@/lib/api";
import { getWorkspace } from "@/lib/session";
import { formatGb, type Plan, type UpgradeRequest } from "@/lib/types";
import { IconCheck } from "@/components/icons";
import { RequestPlanForm } from "./request-form";

export const metadata: Metadata = { title: "Plans & Billing" };

const REQ_TONE: Record<string, string> = {
  PENDING: "text-amber-300 bg-amber-400/10 ring-amber-400/25",
  APPROVED: "text-emerald-300 bg-emerald-400/10 ring-emerald-400/25",
  REJECTED: "text-rose-300 bg-rose-400/10 ring-rose-400/25",
};

export default async function BillingPage() {
  const { workspace, grant } = await getWorkspace();
  const [plansRes, reqRes] = await Promise.all([
    api<{ plans: Plan[] }>("/api/plans", { auth: false }),
    api<{ requests: UpgradeRequest[] }>("/api/upgrade-requests"),
  ]);
  const plans = plansRes.ok ? plansRes.data.plans : [];
  const requests = reqRes.ok ? reqRes.data.requests : [];
  const pending = requests.some((r) => r.status === "PENDING");

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Plans & Billing</h1>
        <p className="mt-1 text-sm text-slate-400">
          You are on the <span className="font-medium text-white">{workspace.planDetails.name}</span> plan
          {grant && <span className="text-amber-200"> with free {grant.label.toLowerCase()} capacity</span>}.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {plans.map((p) => {
          const current = p.tier === workspace.plan;
          return (
            <div key={p.tier} className={`card flex flex-col p-5 ${current ? "border-teal-400/50 ring-1 ring-teal-400/30" : ""}`}>
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-white">{p.name}</h3>
                {current && <span className="rounded-full bg-teal-400/15 px-2 py-0.5 text-[11px] font-semibold text-teal-200">Current</span>}
              </div>
              <p className="mt-3">
                <span className="text-3xl font-bold text-white">${p.priceUsd}</span>
                <span className="text-sm text-slate-500">/mo</span>
              </p>
              <ul className="mt-5 space-y-2 text-sm text-slate-300">
                {[`${formatGb(p.storageGb)} storage`, `${formatGb(p.transferGb)} transfer`, `${p.projectLimit} projects`, `${p.buildMinutes.toLocaleString()} build min`].map((f) => (
                  <li key={f} className="flex items-center gap-2"><IconCheck className="size-4 text-teal-400" />{f}</li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <h2 className="font-semibold text-white">Change plan</h2>
          <p className="mt-1 text-sm text-slate-400">
            Choose a plan and send a request. You will receive payment instructions, and your new capacity is activated
            as soon as payment is confirmed.
          </p>
          <div className="mt-6">
            <RequestPlanForm plans={plans.filter((p) => p.tier !== workspace.plan)} disabled={pending} />
          </div>
        </section>

        <section className="card p-6">
          <h2 className="font-semibold text-white">Request history</h2>
          {requests.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No plan requests yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-line">
              {requests.map((r) => (
                <li key={r.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-medium text-white">{r.requestedPlan.charAt(0) + r.requestedPlan.slice(1).toLowerCase()}</p>
                    <p className="text-xs text-slate-500">{new Date(r.createdAt).toLocaleString()}</p>
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${REQ_TONE[r.status]}`}>{r.status.toLowerCase()}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
