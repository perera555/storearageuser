"use client";

import { useActionState } from "react";
import { login } from "@/app/actions/auth";
import { FormError } from "@/components/auth-shell";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} className="space-y-4">
      <div>
        <label className="label" htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="input" placeholder="you@company.com" />
      </div>
      <div>
        <label className="label" htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="input" placeholder="••••••••" />
      </div>
      <FormError message={state?.error} />
      <button type="submit" disabled={pending} className="btn-primary h-11 w-full">
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
