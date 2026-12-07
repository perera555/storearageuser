"use client";

import { useActionState } from "react";
import { register } from "@/app/actions/auth";
import { FormError } from "@/components/auth-shell";

export function RegisterForm() {
  const [state, action, pending] = useActionState(register, undefined);
  return (
    <form action={action} className="space-y-4">
      <div>
        <label className="label" htmlFor="name">Full name</label>
        <input id="name" name="name" required minLength={2} autoComplete="name" className="input" placeholder="Your name" />
      </div>
      <div>
        <label className="label" htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required autoComplete="email" className="input" placeholder="you@company.com" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" className="input" placeholder="8+ characters" />
        </div>
        <div>
          <label className="label" htmlFor="confirm">Confirm</label>
          <input id="confirm" name="confirm" type="password" required minLength={8} autoComplete="new-password" className="input" placeholder="Repeat" />
        </div>
      </div>
      <FormError message={state?.error} />
      <button type="submit" disabled={pending} className="btn-primary h-11 w-full">
        {pending ? "Creating account…" : "Create free account"}
      </button>
      <p className="text-center text-xs text-slate-500">By continuing you agree to the Terms and Acceptable Use Policy.</p>
    </form>
  );
}
