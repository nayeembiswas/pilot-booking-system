"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import RequireRole from "../../../components/RequireRole";
import StatusBadge from "../../../components/StatusBadge";
import VoyageLine from "../../../components/VoyageLine";
import { useToast } from "../../ToastContext";
import api from "../../../lib/api";

function OwnerBookingsContent() {
  const toast = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payingId, setPayingId] = useState(null);
  const [couponInputs, setCouponInputs] = useState({});

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get("/bookings/my");
      setBookings(data.sort((a, b) => b.id - a.id));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handlePay(bookingId) {
    const code = couponInputs[bookingId];
    if (!code) {
      toast.error("Enter a coupon code first.");
      return;
    }
    setPayingId(bookingId);
    try {
      await api.post(`/bookings/${bookingId}/pay`, { couponCode: code });
      toast.success("Payment successful. Booking is awaiting admin approval.");
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setPayingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-1">Log</p>
          <h1 className="text-2xl font-bold text-ink">My bookings</h1>
        </div>
        <Link href="/owner/bookings/new" className="btn-primary">
          + New booking
        </Link>
      </div>

      <div className="space-y-3">
        {loading ? (
          <p className="font-mono text-sm text-ink/40">Loading…</p>
        ) : bookings.length === 0 ? (
          <div className="card p-10 text-center text-sm text-ink/40">
            No bookings yet.{" "}
            <Link href="/owner/bookings/new" className="font-medium text-beacon-dark hover:underline">
              Create your first booking
            </Link>
            .
          </div>
        ) : (
          bookings.map((b) => (
            <div key={b.id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="mb-1.5 font-mono text-xs text-ink/35">#{b.id}</p>
                  <VoyageLine origin={b.route.origin} destination={b.route.destination} />
                  <p className="mt-2 text-sm text-ink/50">
                    {b.vessel.name} ({b.vessel.registrationNumber})
                  </p>
                  <p className="mt-1 text-sm text-ink/70">
                    Fee: <span className="data-mono font-medium">৳{Number(b.feeAmount).toLocaleString()}</span>
                  </p>
                  {b.pilot && (
                    <p className="text-sm text-ink/70">
                      Assigned: <span className="font-medium">{b.pilot.fullName}</span>
                    </p>
                  )}
                  {b.rejectionReason && (
                    <p className="mt-1 text-sm text-distress">Reason: {b.rejectionReason}</p>
                  )}
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <StatusBadge status={b.status} />
                  <StatusBadge status={b.paymentStatus} />
                </div>
              </div>

              {b.paymentStatus === "UNPAID" && b.status === "PENDING_APPROVAL" && (
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-ink/10 pt-4">
                  <input
                    className="input max-w-xs data-mono"
                    placeholder="CPN-XXXXXXXX"
                    value={couponInputs[b.id] || ""}
                    onChange={(e) =>
                      setCouponInputs((prev) => ({ ...prev, [b.id]: e.target.value.toUpperCase() }))
                    }
                  />
                  <button
                    onClick={() => handlePay(b.id)}
                    disabled={payingId === b.id}
                    className="btn-primary !py-2 !px-3 text-sm"
                  >
                    {payingId === b.id ? "Applying…" : "Apply coupon & pay"}
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function OwnerBookingsPage() {
  return (
    <RequireRole role="OWNER">
      <OwnerBookingsContent />
    </RequireRole>
  );
}
