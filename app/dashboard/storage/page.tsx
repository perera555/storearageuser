import type { Metadata } from "next";
import Link from "next/link";
import { api } from "@/lib/api";
import { getWorkspace } from "@/lib/session";
import { formatBytes, formatGb } from "@/lib/types";
import { FileActions } from "./file-actions";
import { Uploader } from "./uploader";

export const metadata: Metadata = { title: "Storage" };

type FileRow = { id: string; name: string; contentType: string; sizeBytes: number; createdAt: string };

function kind(type: string) {
  if (type.startsWith("image/")) return { label: "IMG", tone: "from-fuchsia-500/30 to-pink-400/20" };
  if (type.startsWith("video/")) return { label: "VID", tone: "from-violet-500/30 to-indigo-400/20" };
  if (type === "application/pdf") return { label: "PDF", tone: "from-rose-500/30 to-orange-400/20" };
  if (type.includes("zip") || type.includes("compressed")) return { label: "ZIP", tone: "from-amber-500/30 to-yellow-400/20" };
  return { label: "DOC", tone: "from-blue-500/30 to-teal-400/20" };
}

export default async function StoragePage() {
  const { usage } = await getWorkspace();
  const res = await api<{ enabled: boolean; maxFileBytes: number; files: FileRow[] }>("/api/files");
  const files = res.ok ? res.data.files : [];
  const enabled = res.ok && res.data.enabled;
  const full = usage.storage.percent >= 100;
  const tone = usage.storage.percent >= 95 ? "from-rose-500 to-rose-400" : usage.storage.percent >= 70 ? "from-amber-500 to-amber-300" : "from-blue-500 to-teal-400";

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Storage</h1>
          <p className="mt-1 text-sm text-slate-400">Private files for your projects. Download links expire after 5 minutes.</p>
        </div>
        <Link href="/dashboard/billing" className="btn-ghost">Add storage</Link>
      </div>

      <div className="card p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-sm text-slate-300">
            <span className="text-2xl font-semibold text-white">{formatGb(usage.storage.used)}</span> used of {formatGb(usage.storage.limit)}
          </p>
          <p className="text-sm text-slate-500">{usage.files} file{usage.files === 1 ? "" : "s"} · {usage.storage.percent}%</p>
        </div>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/[0.06]">
          <div className={`h-full rounded-full bg-gradient-to-r ${tone}`} style={{ width: `${Math.max(usage.storage.percent, 1)}%` }} />
        </div>
        {usage.storage.alert && <p className="mt-3 text-xs text-amber-300">You have used over {usage.storage.alert}% of your storage.</p>}
      </div>

      {!res.ok ? (
        <p className="text-sm text-rose-300">{res.error}</p>
      ) : !enabled ? (
        <div className="card p-6 text-sm text-slate-400">File storage is being set up. Please check back soon.</div>
      ) : (
        <Uploader maxFileBytes={res.data.maxFileBytes} disabled={full} />
      )}

      <section className="card overflow-hidden">
        <div className="border-b border-line px-6 py-4">
          <h2 className="font-semibold text-white">Files</h2>
        </div>
        {files.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm text-slate-500">No files yet. Upload your first file above.</p>
        ) : (
          <ul className="divide-y divide-line">
            {files.map((f) => {
              const k = kind(f.contentType);
              return (
                <li key={f.id} className="flex items-center gap-4 px-6 py-3.5">
                  <span className={`grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${k.tone} text-[10px] font-bold text-white`}>{k.label}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-white">{f.name}</p>
                    <p className="text-xs text-slate-500">
                      {formatBytes(f.sizeBytes)} · {new Date(f.createdAt).toLocaleDateString(undefined, { dateStyle: "medium" })}
                    </p>
                  </div>
                  <FileActions id={f.id} name={f.name} />
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
