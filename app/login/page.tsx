import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth-shell";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your STORLYTIC Cloud account to manage projects, storage, plans and billing.",
  alternates: { canonical: "/login" },
};

export default function LoginPage() {
  return (
    <AuthShell title="Welcome back" subtitle="Sign in to manage your projects and storage.">
      <LoginForm />
      <p className="mt-4 text-right text-sm">
        <Link href="/forgot-password" className="text-slate-400 hover:text-teal-200">Forgot password?</Link>
      </p>
      <p className="mt-6 text-center text-sm text-slate-400">
        New to STORLYTIC?{" "}
        <Link href="/register" className="font-medium text-teal-300 hover:text-teal-200">
          Create a free account
        </Link>
      </p>
    </AuthShell>
  );
}
