import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth-shell";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <AuthShell title="Welcome back" subtitle="Sign in to manage your projects and storage.">
      <LoginForm />
      <p className="mt-6 text-center text-sm text-slate-400">
        New to STORLYTIC?{" "}
        <Link href="/register" className="font-medium text-teal-300 hover:text-teal-200">
          Create a free account
        </Link>
      </p>
    </AuthShell>
  );
}
