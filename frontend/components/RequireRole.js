"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../app/AuthContext";

/**
 * Wrap any page's content to require authentication and (optionally) a specific role.
 * Usage: <RequireRole role="ADMIN"><AdminPageContent /></RequireRole>
 */
export default function RequireRole({ role, children }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (role && user.role !== role) {
      router.replace(user.role === "ADMIN" ? "/admin/dashboard" : "/owner/dashboard");
    }
  }, [user, loading, role, router]);

  if (loading || !user || (role && user.role !== role)) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-navy/50 text-sm">Loading…</p>
      </div>
    );
  }

  return children;
}
