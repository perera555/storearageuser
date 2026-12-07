import Link from "next/link";
import { STATUS_STYLE, ago, type Deployment } from "@/lib/deploy-types";

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${STATUS_STYLE[status] ?? STATUS_STYLE.QUEUED}`}>
      {(status === "BUILDING" || status === "QUEUED") && <span className="size-1.5 animate-pulse rounded-full bg-current" />}
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </span>
  );
}

export function DeploymentRow({ d, showProject }: { d: Deployment; showProject?: boolean }) {
  return (
    <Link href={`/dashboard/deployments/${d.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3.5 text-sm transition hover:bg-white/[0.03]">
      <span className="w-24"><StatusBadge status={d.status} /></span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-white">
          {showProject && d.projectName && <span className="font-semibold">{d.projectName} · </span>}
          {d.commitMessage || "Manual deployment"}
        </p>
        <p className="truncate text-xs text-slate-500">
          <span className="font-mono">{d.branch}</span>
          {d.commitSha && d.commitSha !== "local" && <> · <span className="font-mono">{d.commitSha.slice(0, 7)}</span></>} · {d.trigger}
        </p>
      </div>
      <span className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${d.target === "PRODUCTION" ? "bg-blue-400/10 text-blue-200" : "bg-white/5 text-slate-400"}`}>
        {d.isProduction ? "Current production" : d.target === "PRODUCTION" ? "Production" : "Preview"}
      </span>
      <span className="w-20 text-right text-xs text-slate-500">{ago(d.createdAt)}</span>
    </Link>
  );
}
