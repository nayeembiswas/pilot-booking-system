"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "../app/AuthContext";

const OWNER_LINKS = [
  { href: "/owner/dashboard", label: "Dashboard" },
  { href: "/owner/vessels", label: "My vessels" },
  { href: "/owner/routes", label: "Routes" },
  { href: "/owner/bookings", label: "Bookings" },
];

const ADMIN_LINKS = [
  { href: "/admin/dashboard", label: "Dashboard" },
  { href: "/admin/vessels", label: "Vessels" },
  { href: "/admin/routes", label: "Routes" },
  { href: "/admin/pilots", label: "Pilots" },
  { href: "/admin/coupons", label: "Coupons" },
  { href: "/admin/bookings", label: "Bookings" },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  if (!user) return null;

  const links = user.role === "ADMIN" ? ADMIN_LINKS : OWNER_LINKS;
  const initials = user.fullName
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col bg-ink text-white lg:flex">
        <div className="flex items-center gap-2.5 px-5 py-6">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-beacon text-sm font-bold text-white">⚓</span>
          <div className="leading-tight">
            <p className="font-display text-sm font-semibold tracking-tight">Pilot Booking</p>
            <p className="text-[11px] uppercase tracking-widest text-white/40">Operations</p>
          </div>
        </div>

        <nav className="flex-1 space-y-0.5 px-3">
          {links.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center rounded-md px-3 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-beacon text-white"
                    : "text-white/60 hover:bg-white/5 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 px-3 py-4">
          <div className="flex items-center gap-2.5 rounded-md px-2 py-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 font-mono text-xs font-semibold">
              {initials}
            </span>
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-sm font-medium">{user.fullName}</p>
              <p className="text-[11px] text-white/40">{user.role === "ADMIN" ? "Administrator" : "Owner"}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="mt-1 w-full rounded-md px-3 py-2 text-left text-sm font-medium text-white/50 transition hover:bg-white/5 hover:text-white"
          >
            Log out
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-ink/10 bg-ink px-4 py-3 text-white lg:hidden">
        <Link href={user.role === "ADMIN" ? "/admin/dashboard" : "/owner/dashboard"} className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-beacon text-xs font-bold">⚓</span>
          <span className="font-display text-sm font-semibold">Pilot Booking</span>
        </Link>
        <button onClick={logout} className="text-xs font-medium text-white/60">
          Log out
        </button>
      </header>
      <nav className="flex gap-1 overflow-x-auto border-b border-ink/10 bg-ink px-3 py-2 lg:hidden">
        {links.map((link) => {
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition ${
                active ? "bg-beacon text-white" : "text-white/60 hover:bg-white/5"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
