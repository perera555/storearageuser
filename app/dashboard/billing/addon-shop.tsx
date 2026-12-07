"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { buyAddon } from "@/app/actions/billing";
import type { Addon } from "@/lib/types";
import type { BillingConfig } from "./paddle-checkout";

export function AddonShop({ addons, billing, disabled }: { addons: Addon[]; billing: BillingConfig | null; disabled: boolean }) {
  const router = useRouter();
  const [qty, setQty] = useState<Record<string, number>>({});
  const [message, setMessage] = useState<{ tone: "ok" | "err"; text: string }>();
  const [pending, start] = useTransition();

  function buy(a: Addon) {
    const n = qty[a.key] ?? 1;
    setMessage(undefined);
    start(async () => {
      const res = await buyAddon(a.key, n);
      if (!res.ok) return setMessage({ tone: "err", text: res.error });
      const r = res.data;
      if (r.mode === "checkout") {
        if (!billing || !window.Paddle) return setMessage({ tone: "err", text: "Checkout is still loading — try again in a moment." });
        window.Paddle.Checkout.open({
          items: r.items,
          customer: { email: billing.email },
          customData: billing.customData,
          settings: { displayMode: "overlay", theme: "dark", successUrl: `${window.location.origin}/dashboard/billing?paid=1` },
        });
      } else if (r.mode === "updated") {
        setMessage({ tone: "ok", text: `Adding ${n} × ${a.name}. Your capacity updates in a few seconds.` });
        setTimeout(() => router.refresh(), 4000);
      } else {
        setMessage({ tone: "ok", text: "Request sent. Your extra capacity is activated as soon as payment is confirmed." });
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-3">
        {addons.map((a) => {
          const n = qty[a.key] ?? 1;
          // Transfer and build minutes are only used by hosting, which is not live yet.
          const soon = a.key !== "STORAGE";
          return (
            <div key={a.key} className="rounded-xl border border-line bg-white/[0.02] p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-white">{a.name}</p>
                  <p className="text-xs text-teal-300">{a.unit}</p>
                </div>
                <p className="text-sm font-semibold text-white">
                  ${a.priceUsd}
                  <span className="text-xs font-normal text-slate-500">/mo</span>
                </p>
              </div>
              {a.qty > 0 && <p className="mt-2 text-xs text-slate-400">You have {a.qty} active</p>}
              <div className="mt-4 flex items-center gap-2">
                <select
                  aria-label={`${a.name} quantity`}
                  value={n}
                  onChange={(e) => setQty({ ...qty, [a.key]: Number(e.target.value) })}
                  className="input h-10 w-20"
                >
                  {[1, 2, 3, 4, 5, 10, 20].map((v) => (
                    <option key={v} value={v}>×{v}</option>
                  ))}
                </select>
                <button disabled={pending || disabled || soon} onClick={() => buy(a)} className="btn-primary h-10 flex-1">
                  {soon ? "Coming soon" : `Buy $${a.priceUsd * n}/mo`}
                </button>
              </div>
            </div>
          );
        })}
      </div>
      {message && <p className={`text-sm ${message.tone === "ok" ? "text-emerald-300" : "text-rose-300"}`}>{message.text}</p>}
      {disabled && <p className="text-xs text-amber-300">You have a pending request — wait for it to be reviewed before sending another.</p>}
    </div>
  );
}
