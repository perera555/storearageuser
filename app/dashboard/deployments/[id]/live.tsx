"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { cancelDeployment, pollDeployment, promote, redeploy } from "@/app/actions/deploy";
import { FRAMEWORKS, TERMINAL, duration, type Deployment, type DeployProject, type LogLine } from "@/lib/deploy-types";
import { StatusBadge } from "@/components/deploy-ui";

type Snapshot = { deployment: Deployment; project: DeployProject; logs: LogLine[] };
const STEPS = ["QUEUED", "BUILDING", "READY"] as const;

export function LiveDeployment({ initial }: { initial: Snapshot }) {
  const router = useRouter();
  const [d, setD] = useState(initial.deployment);
  const [project, setProject] = useState(initial.project);
  const [logs, setLogs] = useState(initial.logs);
  const [tab, setTab] = useState<"build" | "runtime">("build");
  const [runtime, setRuntime] = useState<LogLine[]>([]);
  const [msg, setMsg] = useState<string>();
  const [pending, start] = useTransition();
  const box = useRef<HTMLDivElement>(null);
  const done = TERMINAL.includes(d.status);

  useEffect(() => {
    if (done) return;
    const t = setInterval(async () => {
      const r = await pollDeployment(d.id, logs.at(-1)?.id ?? 0);
      if (!r.ok) return;
      setD(r.deployment);
      setProject(r.project);
      if (r.logs.length) setLogs((l) => [...l, ...r.logs]);
    }, 1500);
    return () => clearInterval(t);
  }, [d.id, done, logs]);

  useEffect(() => {
    if (tab !== "runtime") return;
    const load = async () => {
      const r = await pollDeployment(d.id, runtime.at(-1)?.id ?? 0, "runtime");
      if (r.ok && r.logs.length) setRuntime((l) => [...l, ...r.logs]);
    };
    load();
    const t = setInterval(load, 3000);
    return () => clearInterval(t);
  }, [tab, d.id, runtime]);

  useEffect(() => {
    box.current?.scrollTo({ top: box.current.scrollHeight });
  }, [logs, runtime, tab]);

  const act = (fn: () => Promise<{ ok: boolean; error?: string; deploymentId?: string }>) =>
    start(async () => {
      const r = await fn();
      if (!r.ok) return setMsg(r.error);
      if (r.deploymentId) router.push(`/dashboard/deployments/${r.deploymentId}`);
      else (setMsg(undefined), router.refresh());
    });

  const stepIndex = d.status === "READY" ? 2 : d.status === "BUILDING" ? 1 : 0;
  const shown = tab === "build" ? logs : runtime;

  return (
    <div className="space-y-6">
      <div>
        <Link href={`/dashboard/projects/${project.id}`} className="text-sm text-slate-400 hover:text-white">← {project.name}</Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold text-white">Deployment</h1>
          <StatusBadge status={d.status} />
          <span className="rounded-md bg-white/5 px-2 py-0.5 text-xs text-slate-300">{d.target === "PRODUCTION" ? "Production" : "Preview"}</span>
        </div>
        <p className="mt-1 text-sm text-slate-400">
          {d.commitMessage || "Manual deployment"} · <span className="font-mono">{d.branch}</span>
          {d.commitSha && d.commitSha !== "local" && <> · <span className="font-mono">{d.commitSha.slice(0, 7)}</span></>} · {FRAMEWORKS[d.framework] ?? d.framework}
        </p>
      </div>

      {d.status === "READY" && d.url && (
        <div className="rounded-2xl border border-emerald-400/30 bg-gradient-to-r from-emerald-400/15 to-teal-400/5 p-6">
          <h2 className="text-xl font-bold text-white">Your website is live!</h2>
          <p className="mt-1 text-sm text-emerald-100/80">The build finished and the site answered our check.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <a href={d.url} target="_blank" rel="noreferrer" className="btn-primary h-11 px-5">Visit website ↗</a>
            {d.isProduction && project.url && project.url !== d.url && (
              <a href={project.url} target="_blank" rel="noreferrer" className="btn-ghost h-11 px-5">{project.hostname}</a>
            )}
          </div>
          <p className="mt-3 break-all font-mono text-xs text-emerald-100/70">{d.url}</p>
        </div>
      )}

      {d.status === "FAILED" && (
        <div className="rounded-2xl border border-rose-400/30 bg-rose-500/10 p-6">
          <h2 className="text-lg font-semibold text-rose-100">Build failed</h2>
          <p className="mt-1 text-sm text-rose-100/80">{d.errorMessage}</p>
          <p className="mt-2 text-xs text-rose-100/60">Fix the problem in your repository and push, or change the build settings and redeploy.</p>
        </div>
      )}

      <div className="card p-5">
        <ol className="grid grid-cols-3 gap-2 text-center text-xs">
          {STEPS.map((s, i) => {
            const failedHere = (d.status === "FAILED" || d.status === "CANCELED") && i === Math.max(1, stepIndex);
            const active = !failedHere && (i < stepIndex || (i === stepIndex && !done) || (d.status === "READY" && i === 2));
            return (
              <li key={s} className={`rounded-lg px-2 py-2 ring-1 ${failedHere ? "bg-rose-500/10 text-rose-200 ring-rose-400/30" : active ? "bg-blue-400/10 text-blue-100 ring-blue-400/30" : "text-slate-500 ring-line"}`}>
                {failedHere ? (d.status === "CANCELED" ? "Cancelled" : "Failed") : { QUEUED: "Queued", BUILDING: "Building", READY: "Ready" }[s]}
              </li>
            );
          })}
        </ol>
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-1 text-xs text-slate-400">
          <span>Build time: {duration(d.buildDurationMs)}</span>
          <span>Created: {new Date(d.createdAt).toLocaleString()}</span>
          <span className="font-mono">{d.alias}</span>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {!done && <button disabled={pending || d.cancelRequested} onClick={() => act(() => cancelDeployment(d.id))} className="btn-danger h-9 px-4">{d.cancelRequested ? "Cancelling…" : "Cancel deployment"}</button>}
          {done && <button disabled={pending} onClick={() => act(() => redeploy(d.id))} className="btn-ghost h-9 px-4">Redeploy</button>}
          {d.status === "READY" && !d.isProduction && (
            <button
              disabled={pending}
              onClick={() =>
                act(async () => {
                  const r = await promote(d.id);
                  if (r.ok) setD((x) => ({ ...x, isProduction: true }));
                  return r;
                })
              }
              className="btn-ghost h-9 px-4"
            >
              {d.target === "PRODUCTION" ? "Roll back to this deployment" : "Promote to production"}
            </button>
          )}
        </div>
        {msg && <p className="mt-3 text-sm text-rose-300">{msg}</p>}
      </div>

      <div className="card overflow-hidden">
        <div className="flex border-b border-line text-sm">
          {(["build", "runtime"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`px-5 py-3 ${tab === t ? "border-b-2 border-teal-300 text-white" : "text-slate-400 hover:text-white"}`}>
              {t === "build" ? "Build logs" : "Runtime logs"}
            </button>
          ))}
        </div>
        <div ref={box} className="h-[420px] overflow-auto bg-black/40 p-4 font-mono text-xs leading-relaxed">
          {shown.length === 0 && <p className="text-slate-500">{tab === "build" ? (done ? "No log output." : "Waiting for the build server…") : "No runtime output yet. Server apps log here after they receive traffic; static sites have no runtime."}</p>}
          {shown.map((l) => (
            <div key={l.id} className={l.stream === "stderr" ? "text-rose-300" : l.stream === "system" ? "text-teal-300" : "text-slate-300"}>
              <span className="mr-3 select-none text-slate-600">{new Date(l.createdAt).toLocaleTimeString()}</span>
              {l.line}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
