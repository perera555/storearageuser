"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { finishUpload, requestUpload } from "@/app/actions/storage";
import { IconBox } from "@/components/icons";

type Item = { name: string; progress: number; status: "uploading" | "done" | "error"; error?: string };

function putWithProgress(url: string, file: File, onProgress: (p: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    if (file.type) xhr.setRequestHeader("Content-Type", file.type);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`Upload failed (${xhr.status})`)));
    xhr.onerror = () => reject(new Error("Network error during upload"));
    xhr.send(file);
  });
}

export function Uploader({ maxFileBytes, disabled }: { maxFileBytes: number; disabled: boolean }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [drag, setDrag] = useState(false);

  const update = (name: string, patch: Partial<Item>) => setItems((list) => list.map((i) => (i.name === name ? { ...i, ...patch } : i)));

  async function uploadOne(file: File) {
    const key = `${file.name}-${file.size}-${Date.now()}`;
    setItems((list) => [{ name: key, progress: 0, status: "uploading" }, ...list]);
    try {
      if (file.size > maxFileBytes) throw new Error("File is larger than 500 MB");
      const ticket = await requestUpload(file.name, file.size, file.type);
      if (!ticket.ok) throw new Error(ticket.error);
      await putWithProgress(ticket.data.uploadUrl, file, (p) => update(key, { progress: p }));
      const done = await finishUpload(ticket.data.pathname, ticket.data.name);
      if (!done.ok) throw new Error(done.error);
      update(key, { status: "done", progress: 100 });
    } catch (e) {
      update(key, { status: "error", error: e instanceof Error ? e.message : "Upload failed" });
    }
  }

  async function handle(files: FileList | null) {
    if (!files?.length) return;
    await Promise.all(Array.from(files).map(uploadOne));
    router.refresh();
  }

  return (
    <div>
      <button
        type="button"
        disabled={disabled}
        onClick={() => input.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); if (!disabled) handle(e.dataTransfer.files); }}
        className={`flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition disabled:cursor-not-allowed disabled:opacity-50 ${
          drag ? "border-teal-400/70 bg-teal-400/10" : "border-line bg-white/[0.02] hover:border-blue-400/50 hover:bg-blue-500/5"
        }`}
      >
        <span className="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-blue-500/25 to-teal-400/20 text-teal-300">
          <IconBox className="size-6" />
        </span>
        <span className="mt-4 font-semibold text-white">Drop files here or click to upload</span>
        <span className="mt-1 text-sm text-slate-400">Images, video, documents and archives · up to 500 MB each · private by default</span>
      </button>
      <input ref={input} type="file" multiple hidden onChange={(e) => { handle(e.target.files); e.target.value = ""; }} />

      {items.length > 0 && (
        <ul className="mt-4 space-y-2">
          {items.slice(0, 6).map((i) => (
            <li key={i.name} className="rounded-xl border border-line bg-white/[0.02] px-4 py-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="truncate text-slate-200">{i.name.replace(/-\d+-\d+$/, "")}</span>
                <span className={i.status === "error" ? "text-rose-300" : i.status === "done" ? "text-emerald-300" : "text-slate-400"}>
                  {i.status === "error" ? "Failed" : i.status === "done" ? "Uploaded" : `${i.progress}%`}
                </span>
              </div>
              {i.status === "uploading" && (
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                  <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-teal-400 transition-all" style={{ width: `${i.progress}%` }} />
                </div>
              )}
              {i.error && <p className="mt-1 text-xs text-rose-300">{i.error}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
