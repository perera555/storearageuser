import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth-shell";
import { ActionForm } from "@/components/action-form";
import { resetPassword } from "@/app/actions/auth";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false } };

export default async function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  const { token } = await searchParams;
  return (
    <AuthShell title="Choose a new password" subtitle="This signs you out on every device.">
      {typeof token !== "string" ? (
        <p className="text-sm text-rose-200">This link is incomplete. Request a new one from the forgot-password page.</p>
      ) : (
        <ActionForm action={resetPassword} submit="Save new password" pendingLabel="Saving…" hideOnSuccess>
          <input type="hidden" name="token" value={token} />
          <div>
            <label className="label" htmlFor="password">New password</label>
            <input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required className="input" />
          </div>
          <div>
            <label className="label" htmlFor="confirm">Repeat new password</label>
            <input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={8} required className="input" />
          </div>
        </ActionForm>
      )}
      <p className="mt-6 text-center text-sm text-slate-400">
        <Link href="/login" className="font-medium text-teal-300 hover:text-teal-200">Go to sign in</Link>
      </p>
    </AuthShell>
  );
}
