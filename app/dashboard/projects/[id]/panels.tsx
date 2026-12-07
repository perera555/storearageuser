"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { addDomain, deleteEnv, deployBranch, removeDomain, removeProject, saveEnv, updateProject, verifyDomain } from "@/app/actions/deploy";
import { FRAMEWORKS, type DeployProject, type Domain, type EnvVar } from "@/lib/deploy-types";
import { EnvEditor, type EnvRow } from "@/components/env-editor";

function useAction() {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string }>();
  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, success?: string) =>
    start(async () => {
      const r = await fn();
      setMsg(r.ok ? (success ? { ok: true, text: success } : undefined) : { ok: false, text: r.error ?? "Something went wrong" });
    });
  const Note = () => (msg ? <p className={`text-sm ${msg.ok ? "text-emerald-300" : "text-rose-300"}`}>{msg.text}</p> : null);
  return { pending, run, Note };
}

export function DeployButton({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();
  return (
    <div className="text-right">
      <button
        disabled={pending}
        onClick={() =>
          start(async () => {
            const r = await deployBranch(projectId);
            if (r.ok) router.push(`/dashboard/deployments/${r.deploymentId}`);
            else setError(r.error);
          })
        }
        className="btn-primary"
      >
        {pending ? "Starting…" : "Deploy"}
      </button>
      {error && <p className="mt-1 max-w-xs text-xs text-rose-300">{error}</p>}
    </div>
  );
}

export function EnvPanel({ projectId, vars }: { projectId: string; vars: EnvVar[] }) {
  const [rows, setRows] = useState<EnvRow[]>([]);
  const { pending, run, Note } = useAction();
  return (
    <div className="space-y-6">
      <section className="card overflow-hidden">
        <h2 className="border-b border-line px-5 py-3 font-semibold text-white">Saved variables</h2>
        {vars.length === 0 && <p className="px-5 py-6 text-sm text-slate-400">No environment variables yet.</p>}
        <ul className="divide-y divide-line">
          {vars.map((v) => (
            <li key={v.id} className="flex flex-wrap items-center gap-3 px-5 py-3 text-sm">
              <span className="min-w-40 font-mono text-white">{v.key}</span>
              <span className="font-mono text-slate-500">{v.value}</span>
              <span className="flex-1 text-xs text-slate-400">{v.targets.map((t) => t.charAt(0) + t.slice(1).toLowerCase()).join(", ")}</span>
              <button disabled={pending} onClick={() => run(() => deleteEnv(projectId, v.id))} className="btn-ghost h-8 px-3 text-xs">Delete</button>
            </li>
          ))}
        </ul>
      </section>
      <section className="card space-y-4 p-6">
        <div>
          <h2 className="font-semibold text-white">Add or replace variables</h2>
          <p className="text-sm text-slate-400">Values are encrypted and never shown again. Saving a name that exists replaces its value. Redeploy to apply changes.</p>
        </div>
        <EnvEditor rows={rows} onChange={setRows} />
        <Note />
        <button
          disabled={pending || !rows.some((r) => r.key)}
          onClick={() => run(async () => {
            const r = await saveEnv(projectId, rows.filter((x) => x.key));
            if (r.ok) setRows([]);
            return r;
          }, "Saved. Redeploy for the change to take effect.")}
          className="btn-primary h-10 px-5"
        >
          Save variables
        </button>
      </section>
    </div>
  );
}

export function DomainsPanel({ projectId, hostname, domains }: { projectId: string; hostname: string | null; domains: Domain[] }) {
  const [host, setHost] = useState("");
  const { pending, run, Note } = useAction();
  return (
    <div className="space-y-6">
      <section className="card p-6">
        <h2 className="font-semibold text-white">STORLYTIC address</h2>
        <p className="mt-1 font-mono text-sm text-teal-300">{hostname ?? "Assigned when a repository is connected"}</p>
        <p className="mt-1 text-xs text-slate-500">Always points at the current production deployment. Every deployment also gets its own unique address.</p>
      </section>
      <section className="card space-y-4 p-6">
        <h2 className="font-semibold text-white">Custom domains</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(async () => {
              const r = await addDomain(projectId, host);
              if (r.ok) setHost("");
              return r;
            });
          }}
          className="flex gap-2"
        >
          <input value={host} onChange={(e) => setHost(e.target.value)} placeholder="www.example.com" className="input" aria-label="Domain" />
          <button disabled={pending || !host} className="btn-primary h-11 shrink-0 px-5">Add</button>
        </form>
        <Note />
        {domains.map((d) => (
          <div key={d.id} className="rounded-xl border border-line p-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="flex-1 font-mono text-white">{d.hostname}</span>
              <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${d.verified ? "bg-emerald-400/10 text-emerald-300 ring-emerald-400/25" : "bg-amber-400/10 text-amber-300 ring-amber-400/25"}`}>{d.verified ? "Verified" : "Waiting for DNS"}</span>
              {!d.verified && <button disabled={pending} onClick={() => run(() => verifyDomain(projectId, d.id), "Domain verified.")} className="btn-ghost h-8 px-3 text-xs">Check DNS</button>}
              <button disabled={pending} onClick={() => run(() => removeDomain(projectId, d.id))} className="btn-ghost h-8 px-3 text-xs">Remove</button>
            </div>
            {!d.verified && (
              <div className="mt-3 overflow-x-auto">
                <p className="mb-2 text-xs text-slate-400">Add these records at your DNS provider, then press “Check DNS”:</p>
                <table className="w-full text-left font-mono text-xs">
                  <thead className="text-slate-500"><tr><th className="py-1 pr-4">Type</th><th className="pr-4">Name</th><th>Value</th></tr></thead>
                  <tbody className="text-slate-200">
                    {d.dns.map((r) => <tr key={r.type}><td className="py-1 pr-4">{r.type}</td><td className="pr-4">{r.name}</td><td className="select-all break-all">{r.value}</td></tr>)}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ))}
        <p className="text-xs text-slate-500">HTTPS certificates are issued automatically once a domain is verified and its CNAME points to STORLYTIC (requires the hosting server).</p>
      </section>
    </div>
  );
}

export function SettingsForm({ project }: { project: DeployProject }) {
  const { pending, run, Note } = useAction();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const v = (k: string) => String(f.get(k) ?? "").trim();
        run(
          () =>
            updateProject(project.id, {
              name: v("name"),
              branch: v("branch"),
              framework: v("framework"),
              rootDirectory: v("rootDirectory"),
              installCommand: v("installCommand") || null,
              buildCommand: v("buildCommand") || null,
              outputDirectory: v("outputDirectory") || null,
              startCommand: v("startCommand") || null,
              nodeVersion: v("nodeVersion"),
              autoDeploy: f.get("autoDeploy") === "on",
            }),
          "Settings saved. They apply to the next deployment.",
        );
      }}
      className="card space-y-4 p-6"
    >
      <h2 className="font-semibold text-white">Build & deployment settings</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {(
          [
            ["name", "Project name", project.name],
            ["branch", "Production branch", project.branch],
            ["rootDirectory", "Root directory", project.rootDirectory],
            ["installCommand", "Install command", project.installCommand],
            ["buildCommand", "Build command", project.buildCommand],
            ["outputDirectory", "Output directory", project.outputDirectory],
            ["startCommand", "Start command", project.startCommand],
          ] as const
        ).map(([k, label, value]) => (
          <div key={k}>
            <label className="label" htmlFor={k}>{label}</label>
            <input id={k} name={k} defaultValue={value ?? ""} className="input font-mono text-sm" />
          </div>
        ))}
        <div>
          <label className="label" htmlFor="framework">Framework</label>
          <select id="framework" name="framework" defaultValue={project.framework} className="input">
            {Object.entries(FRAMEWORKS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="nodeVersion">Node.js version</label>
          <select id="nodeVersion" name="nodeVersion" defaultValue={project.nodeVersion} className="input">
            {["24", "22", "20", "18"].map((n) => <option key={n} value={n}>{n}.x</option>)}
          </select>
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm text-slate-300">
        <input type="checkbox" name="autoDeploy" defaultChecked={project.autoDeploy} className="accent-blue-500" />
        Deploy automatically on every push (production branch → production, other branches → preview)
      </label>
      <Note />
      <button disabled={pending} className="btn-primary h-10 px-5">{pending ? "Saving…" : "Save settings"}</button>
    </form>
  );
}

export function DangerZone({ projectId, name }: { projectId: string; name: string }) {
  const [confirm, setConfirm] = useState("");
  const { pending, run, Note } = useAction();
  return (
    <section className="card space-y-3 border-rose-500/25 p-6">
      <h2 className="font-semibold text-rose-200">Delete project</h2>
      <p className="text-sm text-slate-400">Removes the project, all deployments, logs, environment variables and domains. Its websites stop immediately. This cannot be undone.</p>
      <label className="label" htmlFor="confirm">Type <span className="font-mono text-white">{name}</span> to confirm</label>
      <input id="confirm" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="input" />
      <Note />
      <button disabled={pending || confirm !== name} onClick={() => run(() => removeProject(projectId, confirm, name))} className="btn-danger h-10 px-5">Delete project</button>
    </section>
  );
}
