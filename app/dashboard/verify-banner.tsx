"use client";

import { useState, useTransition } from "react";
import { resendVerification } from "@/app/actions/auth";

export function VerifyBanner({ email }: { email: string }) {
  const [msg, setMsg] = useState<string>();
  const [pending, start] = useTransition();
  return (
    <div className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl border border-amber-300/25 bg-amber-400/10 px-5 py-4 text-sm text-amber-100">
      <span className="flex-1">
        Please verify <span className="font-semibold">{email}</span>. Until then you cannot upload files, create projects or upgrade.
      </span>
      {msg ? (
        <span className="text-amber-200">{msg}</span>
      ) : (
        <button
          disabled={pending}
          onClick={() =>
            start(async () => {
              const r = await resendVerification();
              setMsg(r?.ok ?? r?.error ?? "Could not send — try again later.");
            })
          }
          className="btn-ghost h-9 px-3"
        >
          {pending ? "Sending…" : "Resend link"}
        </button>
      )}
    </div>
  );
}
