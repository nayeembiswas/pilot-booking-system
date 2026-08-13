"use client";

import { useEffect, useState } from "react";
import RequireRole from "../../../components/RequireRole";
import { useToast } from "../../ToastContext";
import api from "../../../lib/api";

function AdminDashboardContent() {
  const toast = useToast();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const { data } = await api.get("/admin/summary");
        setSummary(data);
      } catch (err) {
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow mb-1">Operations</p>
        <h1 className="text-2xl font-bold text-ink">Admin dashboard</h1>
        <p className="text-sm text-ink/50">Simple report and status tracking across the system.</p>
      </div>

      {loading ? (
        <p className="font-mono text-sm text-ink/40">Loading…</p>
      ) : (
        summary && (
          <>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              <StatCard label="Owners" value={summary.totalOwners} />
              <StatCard label="Vessels/vehicles" value={summary.totalVessels} />
              <StatCard label="Routes" value={summary.totalRoutes} />
              <StatCard label="Pilots" value={summary.totalPilots} />
              <StatCard label="Available pilots" value={summary.availablePilots} accent="beacon" />
              <StatCard label="Coupons" value={summary.totalCoupons} />
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              <BreakdownCard title="Vessels by status" data={summary.vesselsByStatus} />
              <BreakdownCard title="Coupons by status" data={summary.couponsByStatus} />
              <BreakdownCard title="Bookings by status" data={summary.bookingsByStatus} />
            </div>
          </>
        )
      )}
    </div>
  );
}

function StatCard({ label, value, accent }) {
  const accentClass = accent === "beacon" ? "border-l-beacon" : "border-l-ink/15";
  return (
    <div className={`card border-l-4 ${accentClass} p-4`}>
      <p className="text-xs font-medium uppercase tracking-wide text-ink/40">{label}</p>
      <p className="mt-1 font-display text-2xl font-bold text-ink">{value}</p>
    </div>
  );
}

function BreakdownCard({ title, data }) {
  const entries = Object.entries(data || {});
  const max = Math.max(1, ...entries.map(([, v]) => v));
  return (
    <div className="card p-5">
      <h2 className="mb-4 font-display text-sm font-semibold text-ink">{title}</h2>
      <ul className="space-y-3">
        {entries.map(([key, value]) => (
          <li key={key}>
            <div className="mb-1 flex items-center justify-between text-sm">
              <span className="font-mono text-xs uppercase tracking-wide text-ink/50">{key.replaceAll("_", " ")}</span>
              <span className="data-mono font-medium text-ink">{value}</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-ink/[0.06]">
              <div
                className="h-1.5 rounded-full bg-beacon transition-all"
                style={{ width: `${(value / max) * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <RequireRole role="ADMIN">
      <AdminDashboardContent />
    </RequireRole>
  );
}
