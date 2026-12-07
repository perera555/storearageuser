import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth-shell";
import { ActionForm } from "@/components/action-form";
import { forgotPassword } from "@/app/actions/auth";

export const metadata: Metadata = { title: "Forgot password", robots: { index: false } };

export default function ForgotPasswordPage() {
  return (
    <AuthShell title="Forgot your password?" subtitle="Enter your email and we will send you a link to choose a new one.">
      <ActionForm action={forgotPassword} submit="Send reset link" pendingLabel="Sending…" hideOnSuccess>
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required className="input" placeholder="you@company.com" />
        </div>
      </ActionForm>
      <p className="mt-6 text-center text-sm text-slate-400">
        <Link href="/login" className="font-medium text-teal-300 hover:text-teal-200">Back to sign in</Link>
      </p>
    </AuthShell>
  );
}
