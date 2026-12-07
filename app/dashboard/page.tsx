import Link from "next/link";
import { UsageMeter } from "@/components/meter";
import { IconBolt, IconBox, IconFolder, IconGift, IconGlobe } from "@/components/icons";
import { getWorkspace } from "@/lib/session";
import { formatGb } from "@/lib/types";
import { api } from "@/lib/api";
import type { Deployment } from "@/lib/deploy-types";
import { DeploymentRow } from "@/components/deploy-ui";

export default async function Overview() {
  const { user, workspace, entitlements, usage, grant } = await getWorkspace();
  const deps = await api<{ deployments: Deployment[]; counts: Record<string, number> }>("/api/deployments");
  const recent = deps.ok ? deps.data.deployments.slice(0, 6) : [];
  const counts = deps.ok ? deps.data.counts : {};
  const reset = new Date(workspace.usagePeriodReset).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-slate-400">Welcome back,</p>
          <h1 className="text-3xl font-bold text-white">{user.name.split(" ")[0]}</h1>
        </div>
        <div className="flex gap-3">
          <Link href="/dashboard/billing" className="btn-ghost">Upgrade capacity</Link>
          <Link href="/dashboard/new" className="btn-primary">Add New Project</Link>
        </div>
      </div>

      {grant && (
        <div className="relative overflow-hidden rounded-2xl border border-amber-300/25 bg-gradient-to-r from-amber-400/15 via-amber-500/5 to-transparent p-6">
          <div className="flex flex-wrap items-start gap-4">
            <span className="grid size-11 place-items-center rounded-xl bg-amber-400/20 text-amber-200">
              <IconGift className="size-5" />
            </span>
            <div className="flex-1">
              <h2 className="text-lg font-semibold text-amber-100">You have free {grant.label.toLowerCase()} capacity</h2>
              <p className="mt-1 text-sm text-amber-100/70">
                The STORLYTIC team has granted your workspace {formatGb(entitlements.storageGb)} storage,{" "}
                {formatGb(entitlements.transferGb)} transfer and {entitlements.projectLimit} projects at no charge
                {grant.expiresAt ? ` until ${new Date(grant.expiresAt).toLocaleDateString()}` : ""}.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <UsageMeter label="Storage" meter={usage.storage} format={formatGb} icon={<IconBox />} />
        <UsageMeter label="Transfer (with hosting, soon)" meter={usage.transfer} format={formatGb} icon={<IconGlobe />} />
        <UsageMeter label="Projects" meter={usage.projects} format={(n) => String(n)} icon={<IconFolder />} />
        <UsageMeter label="Build minutes (with hosting, soon)" meter={usage.buildMinutes} format={(n) => n.toLocaleString()} icon={<IconBolt />} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Projects", usage.projects.used],
          ["Live deployments", counts.READY ?? 0],
          ["Building now", (counts.BUILDING ?? 0) + (counts.QUEUED ?? 0)],
          ["Failed deployments", counts.FAILED ?? 0],
        ].map(([k, v]) => (
          <div key={k} className="card p-5">
            <p className="text-xs uppercase tracking-wider text-slate-500">{k}</p>
            <p className="mt-1.5 text-2xl font-semibold text-white">{v}</p>
          </div>
        ))}
      </div>

      <section className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <h2 className="font-semibold text-white">Recent deployments</h2>
          <Link href="/dashboard/deployments" className="text-sm text-teal-300 hover:underline">View all</Link>
        </div>
        <div className="divide-y divide-line">
          {recent.length ? (
            recent.map((d) => <DeploymentRow key={d.id} d={d} showProject />)
          ) : (
            <div className="px-5 py-8 text-center text-sm text-slate-400">
              No deployments yet. <Link href="/dashboard/new" className="text-teal-300 hover:underline">Import a Git repository</Link> to deploy your first website.
            </div>
          )}
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <h2 className="font-semibold text-white">Your capacity</h2>
          <p className="mt-1 text-sm text-slate-400">Usage period resets on {reset}.</p>
          <dl className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            {[
              ["Storage", formatGb(entitlements.storageGb)],
              ["Transfer / mo", formatGb(entitlements.transferGb)],
              ["Projects", String(entitlements.projectLimit)],
              ["Build min / mo", entitlements.buildMinutes.toLocaleString()],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl border border-line bg-white/[0.02] p-4">
                <dt className="text-xs uppercase tracking-wider text-slate-500">{k}</dt>
                <dd className="mt-1.5 text-xl font-semibold text-white">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="card flex flex-col p-6">
          <p className="text-xs uppercase tracking-wider text-slate-500">Plan</p>
          <p className="mt-1 text-2xl font-bold text-white">{workspace.planDetails.name}</p>
          <p className="text-sm text-slate-400">
            {workspace.planDetails.priceUsd === 0 ? "Free forever" : `$${workspace.planDetails.priceUsd} / month`}
            {entitlements.complimentary && " · plus free capacity"}
          </p>
          <p className="mt-4 text-sm text-slate-400">Workspace: <span className="font-mono text-slate-300">{workspace.slug}</span></p>
          <Link href="/dashboard/billing" className="btn-primary mt-6 w-full">Compare plans</Link>
        </div>
      </div>
    </div>
  );
}
