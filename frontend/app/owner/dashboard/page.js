"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import RequireRole from "../../../components/RequireRole";
import StatusBadge from "../../../components/StatusBadge";
import VoyageLine from "../../../components/VoyageLine";
import { useToast } from "../../ToastContext";
import api from "../../../lib/api";

function OwnerDashboardContent() {
  const toast = useToast();
  const [vessels, setVessels] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [v, b, c] = await Promise.all([
          api.get("/vessels/my"),
          api.get("/bookings/my"),
          api.get("/coupons/my"),
        ]);
        setVessels(v.data);
        setBookings(b.data);
        setCoupons(c.data);
      } catch (err) {
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const approvedVessels = vessels.filter((v) => v.status === "APPROVED").length;
  const pendingBookings = bookings.filter((b) => b.status === "PENDING_APPROVAL").length;
  const activeCoupons = coupons.filter((c) => c.status === "ACTIVE").length;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-1">Owner console</p>
          <h1 className="text-2xl font-bold text-ink">Dashboard</h1>
        </div>
        <Link href="/owner/bookings/new" className="btn-primary">
          + New booking
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Vessels/vehicles" value={vessels.length} loading={loading} />
        <StatCard label="Approved" value={approvedVessels} loading={loading} accent="beacon" />
        <StatCard label="Pending bookings" value={pendingBookings} loading={loading} accent="brass" />
        <StatCard label="Active coupons" value={activeCoupons} loading={loading} accent="beacon" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-ink">Recent bookings</h2>
            <Link href="/owner/bookings" className="text-xs font-semibold uppercase tracking-wide text-beacon-dark hover:underline">
              View all
            </Link>
          </div>
          {loading ? (
            <p className="font-mono text-sm text-ink/40">Loading…</p>
          ) : bookings.length === 0 ? (
            <EmptyState text="No bookings yet. Create one to get started." />
          ) : (
            <ul className="divide-y divide-ink/10">
              {bookings.slice(0, 5).map((b) => (
                <li key={b.id} className="flex items-center justify-between gap-3 py-3">
                  <VoyageLine origin={b.route.origin} destination={b.route.destination} />
                  <StatusBadge status={b.status} />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-ink">My coupons</h2>
            <span className="text-xs text-ink/35">Issued by admin</span>
          </div>
          {loading ? (
            <p className="font-mono text-sm text-ink/40">Loading…</p>
          ) : coupons.length === 0 ? (
            <EmptyState text="No coupons issued to your account yet." />
          ) : (
            <ul className="divide-y divide-ink/10">
              {coupons.slice(0, 5).map((c) => (
                <li key={c.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="data-mono text-sm font-medium text-ink">{c.code}</p>
                    <p className="text-xs text-ink/45">
                      ৳{Number(c.amount).toLocaleString()} · expires {c.expiryDate}
                    </p>
                  </div>
                  <StatusBadge status={c.status} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, loading, accent }) {
  const accentClass = accent === "beacon" ? "border-l-beacon" : accent === "brass" ? "border-l-brass" : "border-l-ink/15";
  return (
    <div className={`card border-l-4 ${accentClass} p-4`}>
      <p className="text-xs font-medium uppercase tracking-wide text-ink/40">{label}</p>
      <p className="mt-1 font-display text-2xl font-bold text-ink">{loading ? "—" : value}</p>
    </div>
  );
}

function EmptyState({ text }) {
  return (
    <div className="rounded-md border border-dashed border-ink/15 py-8 text-center text-sm text-ink/40">
      {text}
    </div>
  );
}

export default function OwnerDashboardPage() {
  return (
    <RequireRole role="OWNER">
      <OwnerDashboardContent />
    </RequireRole>
  );
}
