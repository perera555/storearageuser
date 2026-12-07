"use client";

import Script from "next/script";
import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { openBillingPortal, switchPlan } from "@/app/actions/billing";
import type { Plan } from "@/lib/types";

export type BillingConfig = {
  enabled: true;
  environment: "sandbox" | "production";
  clientToken: string;
  prices: Record<string, string>;
  email: string;
  customData: { workspaceId: string; sig: string };
  hasSubscription: boolean;
};

type PaddleGlobal = {
  Environment: { set: (env: string) => void };
  Initialize: (opts: { token: string; eventCallback?: (e: { name?: string }) => void }) => void;
  Checkout: { open: (opts: unknown) => void };
};
declare global {
  interface Window {
    Paddle?: PaddleGlobal;
  }
}

export function PaddleCheckout({ config, plans, currentPlan }: { config: BillingConfig; plans: Plan[]; currentPlan: string }) {
  const router = useRouter();
  const ready = useRef(false);
  const [loaded, setLoaded] = useState(false);
  const [message, setMessage] = useState<{ tone: "ok" | "err"; text: string }>();
  const [pending, start] = useTransition();

  function init() {
    if (ready.current || !window.Paddle) return;
    if (config.environment === "sandbox") window.Paddle.Environment.set("sandbox");
    window.Paddle.Initialize({
      token: config.clientToken,
      eventCallback: (e) => {
        if (e.name === "checkout.completed") {
          setMessage({ tone: "ok", text: "Payment received — activating your plan…" });
          // The plan is switched on by Paddle's webhook; refresh until it appears.
          setTimeout(() => router.refresh(), 3000);
          setTimeout(() => router.refresh(), 8000);
        }
      },
    });
    ready.current = true;
    setLoaded(true);
  }

  useEffect(() => {
    if (window.Paddle) init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function subscribe(tier: string) {
    const priceId = config.prices[tier];
    if (!priceId || !window.Paddle) return;
    window.Paddle.Checkout.open({
      items: [{ priceId, quantity: 1 }],
      customer: { email: config.email },
      customData: config.customData,
      settings: { displayMode: "overlay", theme: "dark", successUrl: `${window.location.origin}/dashboard/billing?paid=1` },
    });
  }

  const paid = plans.filter((p) => p.priceUsd > 0 && config.prices[p.tier]);

  return (
    <div className="space-y-4">
      <Script src="https://cdn.paddle.com/paddle/v2/paddle.js" strategy="afterInteractive" onLoad={init} />

      <div className="grid gap-3 sm:grid-cols-2">
        {paid.map((p) => {
          const current = p.tier === currentPlan && config.hasSubscription;
          return (
            <button
              key={p.tier}
              disabled={pending || current || (!config.hasSubscription && !loaded)}
              onClick={() => {
                setMessage(undefined);
                if (!config.hasSubscription) return subscribe(p.tier);
                start(async () => {
                  const res = await switchPlan(p.tier);
                  setMessage(res.ok ? { tone: "ok", text: `Switching to ${p.name}. Changes are prorated.` } : { tone: "err", text: res.error });
                  if (res.ok) setTimeout(() => router.refresh(), 4000);
                });
              }}
              className={`rounded-xl border p-4 text-left transition disabled:cursor-not-allowed disabled:opacity-60 ${
                current ? "border-teal-400/50 bg-teal-400/10" : "border-line bg-white/[0.02] hover:border-blue-400/50 hover:bg-blue-500/5"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-white">{p.name}</span>
                <span className="text-sm font-semibold text-teal-300">${p.priceUsd}/mo</span>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                {current ? "Your current plan" : config.hasSubscription ? "Switch plan" : "Subscribe with card"}
              </p>
            </button>
          );
        })}
      </div>

      {message && <p className={`text-sm ${message.tone === "ok" ? "text-emerald-300" : "text-rose-300"}`}>{message.text}</p>}

      {config.hasSubscription && (
        <button
          disabled={pending}
          onClick={() =>
            start(async () => {
              const res = await openBillingPortal();
              if (res.ok) window.location.href = res.data.url;
              else setMessage({ tone: "err", text: res.error });
            })
          }
          className="btn-ghost w-full"
        >
          Manage billing, invoices &amp; cancellation
        </button>
      )}
      <p className="text-xs text-slate-500">
        Payments are processed securely by Paddle, our merchant of record. Taxes are calculated at checkout.
        {config.environment === "sandbox" && " (Test mode — no real charges.)"}
      </p>
    </div>
  );
}
