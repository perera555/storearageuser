import type { Metadata } from "next";
import { api } from "@/lib/api";
import { getWorkspace } from "@/lib/session";
import { formatGb, type Plan, type UpgradeRequest } from "@/lib/types";
import { IconCheck } from "@/components/icons";
import { RequestPlanForm } from "./request-form";
import { PaddleCheckout, type BillingConfig } from "./paddle-checkout";
import { AddonShop } from "./addon-shop";

export const metadata: Metadata = { title: "Plans & Billing" };

const REQ_TONE: Record<string, string> = {
  PENDING: "text-amber-300 bg-amber-400/10 ring-amber-400/25",
  APPROVED: "text-emerald-300 bg-emerald-400/10 ring-emerald-400/25",
  REJECTED: "text-rose-300 bg-rose-400/10 ring-rose-400/25",
};

export default async function BillingPage({ searchParams }: PageProps<"/dashboard/billing">) {
  const sp = await searchParams;
  const { workspace, grant, addons } = await getWorkspace();
  const [plansRes, reqRes, billingRes] = await Promise.all([
    api<{ plans: Plan[] }>("/api/plans", { auth: false }),
    api<{ requests: UpgradeRequest[] }>("/api/upgrade-requests"),
    api<BillingConfig | { enabled: false }>("/api/billing/config"),
  ]);
  const billing = billingRes.ok && billingRes.data.enabled ? (billingRes.data as BillingConfig) : null;
  const sub = workspace.subscription;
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

      {sp.paid && (
        <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/10 px-5 py-4 text-sm text-emerald-100">
          Thank you! Your payment was received. Your new plan is activated within a few seconds — refresh if it does not show yet.
        </div>
      )}
      {sub && sub.status && (
        <div className="card flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-sm">
          <span className="text-slate-300">
            Card subscription: <span className="font-semibold capitalize text-white">{sub.status.replace("_", " ")}</span>
          </span>
          {sub.currentPeriodEnd && (
            <span className="text-slate-400">
              {sub.cancelAtPeriodEnd ? "Ends" : "Renews"} on {new Date(sub.currentPeriodEnd).toLocaleDateString(undefined, { dateStyle: "medium" })}
            </span>
          )}
          {sub.status === "past_due" && <span className="text-amber-300">Payment failed — please update your card.</span>}
        </div>
      )}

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
                {[`${formatGb(p.storageGb)} storage`, `${formatGb(p.transferGb)} transfer*`, `${p.projectLimit} projects*`, `${p.buildMinutes.toLocaleString()} build min*`].map((f) => (
                  <li key={f} className="flex items-center gap-2"><IconCheck className="size-4 text-teal-400" />{f}</li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
      <p className="-mt-4 text-xs text-slate-500">* Applies once app hosting launches (coming soon). File storage is available now.</p>

      <section className="card p-6">
        <h2 className="font-semibold text-white">Buy more capacity</h2>
        <p className="mt-1 text-sm text-slate-400">
          Need a little more? Keep your plan and add extra storage. Add-ons renew monthly and stack. Transfer and build-minute add-ons arrive with hosting.
        </p>
        <div className="mt-6">
          <AddonShop addons={addons ?? []} billing={billing} disabled={!billing && pending} />
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <h2 className="font-semibold text-white">{billing ? "Upgrade with card" : "Change plan"}</h2>
          <p className="mt-1 text-sm text-slate-400">
            {billing
              ? "Pay securely by card. Your new capacity is activated automatically as soon as the payment succeeds."
              : "Choose a plan and send a request. You will receive payment instructions, and your new capacity is activated as soon as payment is confirmed."}
          </p>
          <div className="mt-6">
            {billing ? (
              <PaddleCheckout config={billing} plans={plans} currentPlan={workspace.plan} />
            ) : (
              <RequestPlanForm plans={plans.filter((p) => p.tier !== workspace.plan)} disabled={pending} />
            )}
          </div>
        </section>

        <section className="card p-6">
          <h2 className="font-semibold text-white">Request history</h2>
          {requests.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No requests yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-line">
              {requests.map((r) => (
                <li key={r.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-medium text-white">
                      {r.addonKey
                        ? `${addons?.find((a) => a.key === r.addonKey)?.name ?? r.addonKey} ×${r.addonQty}`
                        : r.requestedPlan
                          ? `${r.requestedPlan.charAt(0) + r.requestedPlan.slice(1).toLowerCase()} plan`
                          : "Request"}
                    </p>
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
