"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { downloadLink, removeFile } from "@/app/actions/storage";
import { IconTrash } from "@/components/icons";

export function FileActions({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();

  return (
    <div className="flex items-center gap-1">
      {error && <span className="mr-2 text-xs text-rose-300">{error}</span>}
      <button
        disabled={pending}
        onClick={() =>
          start(async () => {
            const res = await downloadLink(id);
            if (res.ok) window.open(res.data.url, "_blank", "noopener");
            else setError(res.error);
          })
        }
        className="btn-ghost h-8 px-3 text-xs"
      >
        Download
      </button>
      <button
        disabled={pending}
        aria-label={`Delete ${name}`}
        title="Delete"
        onClick={() => {
          if (!confirm(`Delete ${name}? This cannot be undone.`)) return;
          start(async () => {
            const res = await removeFile(id);
            if (res.ok) router.refresh();
            else setError(res.error);
          });
        }}
        className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-300"
      >
        <IconTrash />
      </button>
    </div>
  );
}
