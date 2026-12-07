import type { Meter } from "@/lib/types";

export function UsageMeter({
  label,
  meter,
  format,
  icon,
}: {
  label: string;
  meter: Meter;
  format: (n: number) => string;
  icon: React.ReactNode;
}) {
  const tone =
    meter.alert === 95 ? "from-rose-500 to-rose-400" : meter.alert === 85 ? "from-amber-500 to-amber-300" : meter.alert === 70 ? "from-yellow-400 to-amber-300" : "from-blue-500 to-teal-400";

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5 text-sm text-slate-300">
          <span className="grid size-8 place-items-center rounded-lg bg-white/[0.05] text-teal-300">{icon}</span>
          {label}
        </div>
        <span className="font-mono text-xs text-slate-400">{meter.percent}%</span>
      </div>
      <div className="mt-4 flex items-baseline gap-1.5">
        <span className="text-2xl font-semibold text-white">{format(meter.used)}</span>
        <span className="text-sm text-slate-500">of {format(meter.limit)}</span>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/[0.06]">
        <div className={`h-full rounded-full bg-gradient-to-r ${tone}`} style={{ width: `${Math.max(meter.percent, 1.5)}%` }} />
      </div>
      {meter.alert && (
        <p className="mt-3 text-xs text-amber-300">
          {meter.alert >= 95 ? "Almost full — upgrade to avoid interruptions." : `Over ${meter.alert}% used this period.`}
        </p>
      )}
    </div>
  );
}
