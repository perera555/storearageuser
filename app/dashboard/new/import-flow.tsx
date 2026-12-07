"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { detectSettings, importAndDeploy, listRepos, repoBranches } from "@/app/actions/deploy";
import { FRAMEWORKS, type BuildSettings, type Repo } from "@/lib/deploy-types";
import { IconGit } from "@/components/icons";
import { EnvEditor, type EnvRow } from "@/components/env-editor";

const NODE = ["24", "22", "20", "18"];

export function ImportFlow({ connectedAs }: { connectedAs: string | null }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [repos, setRepos] = useState<Repo[] | null>(null);
  const [listError, setListError] = useState<string>();
  const [repo, setRepo] = useState<Repo | null>(null);

  useEffect(() => {
    const t = setTimeout(async () => {
      const r = await listRepos(q);
      if (r.ok) (setRepos(r.repos), setListError(undefined));
      else (setRepos([]), setListError(r.error));
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  if (repo) return <Configure repo={repo} onBack={() => setRepo(null)} onDeployed={(id) => router.push(`/dashboard/deployments/${id}`)} />;

  return (
    <section className="card p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-semibold text-white">Import Git Repository</h2>
        {connectedAs && <span className="text-xs text-slate-400">GitHub: <span className="text-slate-200">{connectedAs}</span></span>}
      </div>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search repositories…" className="input mt-4" aria-label="Search repositories" />
      <ul className="mt-3 divide-y divide-line overflow-hidden rounded-xl border border-line">
        {repos === null && <li className="px-4 py-6 text-center text-sm text-slate-500">Loading repositories…</li>}
        {repos?.length === 0 && <li className="px-4 py-6 text-center text-sm text-slate-500">{listError ?? "No repositories match."}</li>}
        {repos?.map((r) => (
          <li key={r.id} className="flex items-center gap-3 px-4 py-3">
            <IconGit className="size-4 text-slate-400" />
            <span className="min-w-0 flex-1 truncate text-sm text-white">
              {r.fullName}
              {r.private && <span className="ml-2 rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-slate-400">private</span>}
              {r.fullName.startsWith("local:") && <span className="ml-2 rounded bg-amber-400/10 px-1.5 py-0.5 text-[10px] text-amber-300">dev test source</span>}
            </span>
            <button onClick={() => setRepo(r)} className="btn-primary h-9 px-4">Import</button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Configure({ repo, onBack, onDeployed }: { repo: Repo; onBack: () => void; onDeployed: (id: string) => void }) {
  const [name, setName] = useState(repo.fullName.split(/[/:]/).pop() ?? "");
  const [branches, setBranches] = useState<string[]>([repo.defaultBranch]);
  const [branch, setBranch] = useState(repo.defaultBranch);
  const [root, setRoot] = useState("");
  const [s, setS] = useState<BuildSettings | null>(null);
  const [env, setEnv] = useState<EnvRow[]>([]);
  const [error, setError] = useState<string>();
  const [detecting, startDetect] = useTransition();
  const [deploying, startDeploy] = useTransition();

  useEffect(() => {
    repoBranches(repo.fullName).then((r) => r.ok && setBranches(r.branches.length ? r.branches : [repo.defaultBranch]));
  }, [repo]);

  const detect = () =>
    startDetect(async () => {
      const r = await detectSettings(repo.fullName, branch, root);
      if (r.ok) (setS(r.settings), setError(undefined));
      else setError(r.error);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(detect, [branch]);

  const set = (k: keyof BuildSettings, v: string) => setS((p) => (p ? { ...p, [k]: v || null } : p));
  const deploy = () =>
    startDeploy(async () => {
      if (!s) return;
      const r = await importAndDeploy({ ...s, name, repo: repo.fullName, branch, rootDirectory: root, env: env.filter((e) => e.key) });
      if (r.ok) onDeployed(r.deploymentId);
      else setError(r.error);
    });

  return (
    <section className="card p-6">
      <button onClick={onBack} className="text-sm text-slate-400 hover:text-white">← Choose another repository</button>
      <h2 className="mt-3 text-lg font-semibold text-white">Configure Project</h2>
      <p className="text-sm text-slate-400">Importing <span className="font-mono text-slate-200">{repo.fullName}</span></p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div>
          <label className="label" htmlFor="name">Project name</label>
          <input id="name" value={name} onChange={(e) => setName(e.target.value)} className="input" maxLength={60} />
        </div>
        <div>
          <label className="label" htmlFor="branch">Production branch</label>
          <select id="branch" value={branch} onChange={(e) => setBranch(e.target.value)} className="input">
            {branches.map((b) => <option key={b}>{b}</option>)}
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="label" htmlFor="root">Root directory</label>
          <div className="flex gap-2">
            <input id="root" value={root} onChange={(e) => setRoot(e.target.value)} placeholder="./ (repository root)" className="input" />
            <button onClick={detect} disabled={detecting} className="btn-ghost h-11 shrink-0 px-4">{detecting ? "Detecting…" : "Detect again"}</button>
          </div>
        </div>
      </div>

      {s && (
        <div className="mt-6 rounded-2xl border border-line bg-white/[0.02] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold text-white">Build settings</h3>
            <span className={`text-xs ${s.detected ? "text-emerald-300" : "text-amber-300"}`}>
              {s.detected ? `Detected ${FRAMEWORKS[s.framework]} · ${s.packageManager}` : "Framework not recognised — please check the settings"}
            </span>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <label className="label" htmlFor="fw">Framework</label>
              <select id="fw" value={s.framework} onChange={(e) => set("framework", e.target.value)} className="input">
                {Object.entries(FRAMEWORKS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="node">Node.js version</label>
              <select id="node" value={s.nodeVersion} onChange={(e) => set("nodeVersion", e.target.value)} className="input">
                {NODE.map((n) => <option key={n} value={n}>{n}.x</option>)}
              </select>
            </div>
            {(
              [
                ["installCommand", "Install command", "npm install"],
                ["buildCommand", "Build command", "npm run build"],
                ["outputDirectory", "Output directory", "dist"],
                ["startCommand", "Start command (server apps)", "npm run start"],
              ] as const
            ).map(([k, label, ph]) => (
              <div key={k}>
                <label className="label" htmlFor={k}>{label}</label>
                <input id={k} value={s[k] ?? ""} onChange={(e) => set(k, e.target.value)} placeholder={`None (e.g. ${ph})`} className="input font-mono text-sm" />
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 rounded-2xl border border-line bg-white/[0.02] p-5">
        <h3 className="font-semibold text-white">Environment variables</h3>
        <p className="mb-4 text-sm text-slate-400">Encrypted when saved. Values cannot be viewed again afterwards.</p>
        <EnvEditor rows={env} onChange={setEnv} />
      </div>

      {error && <p className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">{error}</p>}
      <button onClick={deploy} disabled={!s || deploying || name.trim().length < 2} className="btn-primary mt-6 h-12 w-full text-base">
        {deploying ? "Starting deployment…" : "Deploy"}
      </button>
    </section>
  );
}
