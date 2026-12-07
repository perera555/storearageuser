"use client";

export type EnvRow = { key: string; value: string; targets: string[] };
const TARGETS = ["PRODUCTION", "PREVIEW", "DEVELOPMENT"] as const;

/** Rows of name / secret value / environments. Values are typed once and never shown back by the server. */
export function EnvEditor({ rows, onChange }: { rows: EnvRow[]; onChange: (rows: EnvRow[]) => void }) {
  const update = (i: number, patch: Partial<EnvRow>) => onChange(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  return (
    <div className="space-y-3">
      {rows.map((r, i) => (
        <div key={i} className="grid gap-2 rounded-xl border border-line p-3 md:grid-cols-[1fr_1fr_auto]">
          <input value={r.key} onChange={(e) => update(i, { key: e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, "_") })} placeholder="NAME" className="input font-mono text-sm" aria-label="Variable name" />
          <input value={r.value} onChange={(e) => update(i, { value: e.target.value })} placeholder="Value" type="password" autoComplete="off" className="input font-mono text-sm" aria-label="Variable value" />
          <button type="button" onClick={() => onChange(rows.filter((_, j) => j !== i))} className="btn-ghost h-11 px-3" aria-label="Remove variable">Remove</button>
          <div className="flex flex-wrap gap-3 md:col-span-3">
            {TARGETS.map((t) => (
              <label key={t} className="flex items-center gap-1.5 text-xs text-slate-400">
                <input
                  type="checkbox"
                  checked={r.targets.includes(t)}
                  onChange={(e) => update(i, { targets: e.target.checked ? [...r.targets, t] : r.targets.filter((x) => x !== t) })}
                  className="accent-blue-500"
                />
                {t.charAt(0) + t.slice(1).toLowerCase()}
              </label>
            ))}
          </div>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...rows, { key: "", value: "", targets: [...TARGETS] }])} className="btn-ghost h-10 px-4">+ Add variable</button>
    </div>
  );
}
