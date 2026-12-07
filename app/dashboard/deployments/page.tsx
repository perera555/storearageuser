import type { Metadata } from "next";
import Link from "next/link";
import { api } from "@/lib/api";
import type { Deployment } from "@/lib/deploy-types";
import { DeploymentRow } from "@/components/deploy-ui";

export const metadata: Metadata = { title: "Deployments" };

export default async function DeploymentsPage() {
  const res = await api<{ deployments: Deployment[]; counts: Record<string, number> }>("/api/deployments");
  const list = res.ok ? res.data.deployments : [];
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Deployments</h1>
          <p className="mt-1 text-sm text-slate-400">Every build across your projects, newest first.</p>
        </div>
        <Link href="/dashboard/new" className="btn-primary">Add New Project</Link>
      </div>
      {!res.ok && <p className="text-sm text-rose-300">{res.error}</p>}
      <div className="card divide-y divide-line overflow-hidden">
        {list.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm text-slate-400">No deployments yet. Import a repository to create your first one.</p>
        ) : (
          list.map((d) => <DeploymentRow key={d.id} d={d} showProject />)
        )}
      </div>
    </div>
  );
}
