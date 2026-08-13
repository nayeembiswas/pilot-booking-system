"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "../AuthContext";
import { useToast } from "../ToastContext";

export default function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const data = await login(email, password);
      toast.success(`Welcome back, ${data.fullName.split(" ")[0]}.`);
      router.push(data.role === "ADMIN" ? "/admin/dashboard" : "/owner/dashboard");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-sm flex-col justify-center">
      <div className="mb-6 text-center">
        <span className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-md bg-ink text-lg text-white">⚓</span>
        <h1 className="text-xl font-bold text-ink">Welcome back</h1>
        <p className="text-sm text-ink/50">Log in to your dashboard.</p>
      </div>

      <div className="card p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Email</label>
            <input
              type="email"
              required
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="label">Password</label>
            <input
              type="password"
              required
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? "Logging in…" : "Log in"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-ink/60">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-medium text-beacon-dark hover:underline">
            Register as owner
          </Link>
        </p>
      </div>

      <div className="mt-4 rounded-lg border border-ink/10 bg-white px-4 py-3 font-mono text-xs text-ink/50">
        <p className="mb-1 font-sans font-semibold uppercase tracking-wide text-ink/60">Demo credentials</p>
        <p>admin@pilotbooking.com · Admin@123</p>
        <p>owner@pilotbooking.com · Owner@123</p>
      </div>
    </div>
  );
}
