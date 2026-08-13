"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "./AuthContext";

const OWNER_FEATURES = [
  { title: "Register vessels & vehicles", copy: "Submit registration details once — track approval status from your dashboard." },
  { title: "Browse fixed-fee routes", copy: "See every active route and its service fee before you commit to a booking." },
  { title: "Pay instantly with a coupon", copy: "Apply an issued coupon code and the system validates it in real time." },
  { title: "Track every booking", copy: "Follow a booking from submission through pilot assignment to completion." },
];

const ADMIN_FEATURES = [
  { title: "Approve or reject vessels", copy: "Review owner submissions with one click, with an optional reason on rejection." },
  { title: "Manage routes & fees", copy: "Create, edit, and activate/deactivate routes with fixed service fees." },
  { title: "Dispatch pilots", copy: "Assign an available pilot or service provider the moment payment clears." },
  { title: "Issue & track coupons", copy: "Issue coupons per owner and watch status move from active to used." },
];

const FLOW_STEPS = [
  { n: "01", title: "Register & add a vessel", copy: "Owner signs up and submits vessel/vehicle details for approval." },
  { n: "02", title: "Admin approves", copy: "Admin reviews the submission and approves or rejects it." },
  { n: "03", title: "Book a route", copy: "Owner selects an approved vessel and an active route." },
  { n: "04", title: "Pay with a coupon", copy: "A valid coupon covers the route fee — validated instantly." },
  { n: "05", title: "Pilot assigned", copy: "Admin assigns an available pilot once payment is confirmed." },
  { n: "06", title: "Track to completion", copy: "Owner follows the booking through to completion." },
];

export default function HomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (user) {
      router.replace(user.role === "ADMIN" ? "/admin/dashboard" : "/owner/dashboard");
    }
  }, [user, loading, router]);

  if (loading || user) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <p className="font-mono text-sm text-ink/40">Loading…</p>
      </div>
    );
  }

  return (
    <div className="space-y-24 pb-16 sm:space-y-32">
      {/* Hero */}
      <section className="grid items-center gap-12 pt-6 lg:grid-cols-2 lg:gap-8 lg:pt-12">
        <div>
          <p className="eyebrow mb-4">Pilot Booking &amp; Coupon Payment</p>
          <h1 className="text-4xl font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl">
            Plot the voyage.
            <br />
            Pay by coupon.
            <br />
            <span className="text-beacon-dark">Track it through.</span>
          </h1>
          <p className="mt-5 max-w-md text-base text-ink/55">
            A mini operations console where vessel and vehicle owners request
            pilot or service support for a route and settle the fee with a
            coupon — while admins manage routes, pilots, and approvals from
            one dispatch board.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/register" className="btn-primary">
              Register as owner
            </Link>
            <Link href="/login" className="btn-secondary">
              Log in
            </Link>
          </div>
          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-ink/45">
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-beacon" /> JWT-secured roles
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-beacon" /> Real-time coupon validation
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-beacon" /> Full status tracking
            </span>
          </div>
        </div>

        <ChartIllustration />
      </section>

      {/* Feature split: Owner vs Admin */}
      <section>
        <div className="mb-10 text-center">
          <p className="eyebrow mb-2">Two roles, one console</p>
          <h2 className="text-2xl font-bold text-ink sm:text-3xl">Built for owners and admins alike</h2>
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card p-6">
            <div className="mb-5 flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-beacon/10 text-beacon-dark">⛴</span>
              <h3 className="font-display text-lg font-semibold text-ink">For owners</h3>
            </div>
            <ul className="space-y-4">
              {OWNER_FEATURES.map((f) => (
                <li key={f.title} className="flex gap-3">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-beacon" />
                  <div>
                    <p className="text-sm font-semibold text-ink">{f.title}</p>
                    <p className="text-sm text-ink/55">{f.copy}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="card p-6">
            <div className="mb-5 flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-ink/10 text-ink">⚓</span>
              <h3 className="font-display text-lg font-semibold text-ink">For admins</h3>
            </div>
            <ul className="space-y-4">
              {ADMIN_FEATURES.map((f) => (
                <li key={f.title} className="flex gap-3">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ink/50" />
                  <div>
                    <p className="text-sm font-semibold text-ink">{f.title}</p>
                    <p className="text-sm text-ink/55">{f.copy}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section>
        <div className="mb-10 text-center">
          <p className="eyebrow mb-2">Main business flow</p>
          <h2 className="text-2xl font-bold text-ink sm:text-3xl">From registration to completion</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FLOW_STEPS.map((step, i) => (
            <div key={step.n} className="card relative overflow-hidden p-5">
              <span className="font-display text-3xl font-bold text-ink/10">{step.n}</span>
              <p className="mt-2 text-sm font-semibold text-ink">{step.title}</p>
              <p className="mt-1 text-sm text-ink/55">{step.copy}</p>
              {i < FLOW_STEPS.length - 1 && (
                <span className="absolute right-3 top-5 hidden text-ink/15 sm:block lg:hidden">→</span>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="card overflow-hidden">
        <div className="grid gap-8 p-8 sm:p-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="eyebrow mb-2">Get started</p>
            <h2 className="text-2xl font-bold text-ink sm:text-3xl">
              Try it now with a demo account
            </h2>
            <p className="mt-3 max-w-md text-sm text-ink/55">
              Sample vessels, routes, pilots, and coupons are pre-seeded so you
              can explore the full flow immediately — no setup required.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/login" className="btn-primary">
                Log in to explore
              </Link>
              <Link href="/register" className="btn-secondary">
                Create an owner account
              </Link>
            </div>
          </div>
          <div className="rounded-lg border border-ink/10 bg-paper px-5 py-4 font-mono text-sm text-ink/60">
            <p className="mb-3 font-sans text-xs font-semibold uppercase tracking-wide text-ink/70">
              Demo credentials
            </p>
            <div className="space-y-2">
              <div className="flex items-center justify-between rounded-md bg-white px-3 py-2">
                <span className="text-ink/40">Admin</span>
                <span>admin@pilotbooking.com / Admin@123</span>
              </div>
              <div className="flex items-center justify-between rounded-md bg-white px-3 py-2">
                <span className="text-ink/40">Owner</span>
                <span>owner@pilotbooking.com / Owner@123</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="flex flex-col items-center gap-2 border-t border-ink/10 pt-8 text-center text-xs text-ink/35">
        <span className="flex items-center gap-1.5">
          <span className="flex h-5 w-5 items-center justify-center rounded bg-ink text-[10px] text-white">⚓</span>
          Pilot Booking &amp; Coupon Payment Management System
        </span>
        <span>Sample project — full-stack demo application.</span>
      </footer>
    </div>
  );
}

/**
 * Custom hero illustration: a stylized chart with three ports connected by
 * plotted voyage lines, echoing the app's VoyageLine motif at hero scale.
 */
function ChartIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-md">
      <svg viewBox="0 0 480 420" className="w-full" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="480" height="420" rx="20" className="fill-ink" />
        <g opacity="0.08" stroke="white" strokeWidth="1">
          {Array.from({ length: 11 }).map((_, i) => (
            <line key={`v${i}`} x1={i * 48} y1="0" x2={i * 48} y2="420" />
          ))}
          {Array.from({ length: 9 }).map((_, i) => (
            <line key={`h${i}`} x1="0" y1={i * 48} x2="480" y2={i * 48} />
          ))}
        </g>

        {/* voyage tracks */}
        <path d="M90 300 C 150 260, 190 220, 250 180" stroke="#0EA8A0" strokeWidth="2" strokeDasharray="6 6" opacity="0.8" />
        <path d="M250 180 C 300 150, 330 120, 380 90" stroke="#0EA8A0" strokeWidth="2" strokeDasharray="6 6" opacity="0.8" />
        <path d="M250 180 C 260 230, 280 270, 330 310" stroke="#C98A3B" strokeWidth="2" strokeDasharray="6 6" opacity="0.7" />

        {/* waypoints */}
        <circle cx="90" cy="300" r="7" fill="#0F2A4A" stroke="white" strokeWidth="2" />
        <circle cx="250" cy="180" r="9" fill="#0EA8A0" stroke="white" strokeWidth="2.5" />
        <circle cx="380" cy="90" r="7" fill="#0F2A4A" stroke="white" strokeWidth="2" />
        <circle cx="330" cy="310" r="7" fill="#C98A3B" stroke="white" strokeWidth="2" />

        {/* labels */}
        <text x="60" y="325" fill="white" fillOpacity="0.65" fontSize="12" fontFamily="monospace">Chattogram</text>
        <text x="222" y="165" fill="white" fillOpacity="0.9" fontSize="12" fontFamily="monospace">Hub</text>
        <text x="352" y="75" fill="white" fillOpacity="0.65" fontSize="12" fontFamily="monospace">Mongla</text>
        <text x="300" y="335" fill="white" fillOpacity="0.65" fontSize="12" fontFamily="monospace">Khulna</text>

        {/* small vessel marker traveling the main track */}
        <g transform="translate(170,235) rotate(-38)">
          <path d="M0 0 L14 5 L0 10 Z" fill="white" />
        </g>
      </svg>

      <div className="absolute -bottom-4 -right-4 rounded-lg border border-ink/10 bg-white px-4 py-3 shadow-lg sm:-right-8">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-ink/40">Live status</p>
        <p className="mt-0.5 flex items-center gap-1.5 font-mono text-xs font-semibold text-beacon-dark">
          <span className="h-1.5 w-1.5 rounded-full bg-beacon" /> ASSIGNED
        </p>
      </div>
    </div>
  );
}
