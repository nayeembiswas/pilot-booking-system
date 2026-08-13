"use client";

import { useEffect, useState } from "react";
import RequireRole from "../../../components/RequireRole";
import StatusBadge from "../../../components/StatusBadge";
import VoyageLine from "../../../components/VoyageLine";
import { useToast } from "../../ToastContext";
import api from "../../../lib/api";

function AdminBookingsContent() {
  const toast = useToast();
  const [bookings, setBookings] = useState([]);
  const [pilots, setPilots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("PENDING_APPROVAL");
  const [busyId, setBusyId] = useState(null);
  const [pilotSelections, setPilotSelections] = useState({});
  const [rejectReasons, setRejectReasons] = useState({});

  async function load() {
    setLoading(true);
    try {
      const [b, p] = await Promise.all([
        api.get("/bookings"),
        api.get("/pilots/available"),
      ]);
      setBookings(b.data.sort((a, b2) => b2.id - a.id));
      setPilots(p.data);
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

  async function handleApprove(id) {
    const pilotId = pilotSelections[id];
    if (!pilotId) {
      toast.error("Select a pilot/service provider to assign before approving.");
      return;
    }
    setBusyId(id);
    try {
      await api.patch(`/bookings/${id}/approve`, { pilotId: Number(pilotId) });
      toast.success("Booking approved and pilot assigned.");
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleReject(id) {
    setBusyId(id);
    try {
      await api.patch(`/bookings/${id}/reject`, { reason: rejectReasons[id] || "Rejected by admin" });
      toast.success("Booking rejected.");
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleComplete(id) {
    setBusyId(id);
    try {
      await api.patch(`/bookings/${id}/complete`);
      toast.success("Booking marked completed.");
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  }

  const filtered = filter === "ALL" ? bookings : bookings.filter((b) => b.status === filter);

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow mb-1">Dispatch</p>
        <h1 className="text-2xl font-bold text-ink">Booking approval &amp; assignment</h1>
        <p className="text-sm text-ink/50">Approve paid bookings and assign an available pilot/service provider.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {["PENDING_APPROVAL", "ASSIGNED", "COMPLETED", "REJECTED", "ALL"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
              filter === f ? "bg-ink text-white" : "bg-white text-ink/55 border border-ink/10 hover:bg-ink/5"
            }`}
          >
            {f === "ALL" ? "All" : f.replaceAll("_", " ")}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {loading ? (
          <p className="font-mono text-sm text-ink/40">Loading…</p>
        ) : filtered.length === 0 ? (
          <div className="card p-10 text-center text-sm text-ink/40">No bookings in this view.</div>
        ) : (
          filtered.map((b) => (
            <div key={b.id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="mb-1.5 font-mono text-xs text-ink/35">#{b.id}</p>
                  <VoyageLine origin={b.route.origin} destination={b.route.destination} />
                  <p className="mt-2 text-sm text-ink/50">
                    {b.vessel.name} ({b.vessel.registrationNumber}) · Owner: {b.ownerName}
                  </p>
                  <p className="mt-1 text-sm text-ink/70">
                    Fee: <span className="data-mono font-medium">৳{Number(b.feeAmount).toLocaleString()}</span>
                    {b.coupon && <span className="ml-2 data-mono text-xs text-ink/45">via {b.coupon.code}</span>}
                  </p>
                  {b.pilot && (
                    <p className="text-sm text-ink/70">Assigned: <span className="font-medium">{b.pilot.fullName}</span></p>
                  )}
                  {b.rejectionReason && <p className="mt-1 text-sm text-distress">Reason: {b.rejectionReason}</p>}
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <StatusBadge status={b.status} />
                  <StatusBadge status={b.paymentStatus} />
                </div>
              </div>

              {b.status === "PENDING_APPROVAL" && b.paymentStatus === "PAID" && (
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-ink/10 pt-4">
                  <select
                    className="input max-w-xs"
                    value={pilotSelections[b.id] || ""}
                    onChange={(e) => setPilotSelections((prev) => ({ ...prev, [b.id]: e.target.value }))}
                  >
                    <option value="">Select pilot/provider to assign</option>
                    {pilots.map((p) => (
                      <option key={p.id} value={p.id}>{p.fullName} ({p.licenseNumber})</option>
                    ))}
                  </select>
                  <button
                    onClick={() => handleApprove(b.id)}
                    disabled={busyId === b.id}
                    className="btn-primary !py-2 !px-3 text-sm"
                  >
                    Approve &amp; assign
                  </button>
                  <input
                    className="input max-w-[220px]"
                    placeholder="Rejection reason (optional)"
                    value={rejectReasons[b.id] || ""}
                    onChange={(e) => setRejectReasons((prev) => ({ ...prev, [b.id]: e.target.value }))}
                  />
                  <button
                    onClick={() => handleReject(b.id)}
                    disabled={busyId === b.id}
                    className="btn-danger !py-2 !px-3 text-sm"
                  >
                    Reject
                  </button>
                </div>
              )}

              {b.status === "PENDING_APPROVAL" && b.paymentStatus === "UNPAID" && (
                <div className="mt-4 border-t border-ink/10 pt-4 text-sm text-ink/40">
                  Waiting on owner payment before this booking can be approved.
                </div>
              )}

              {b.status === "ASSIGNED" && (
                <div className="mt-4 border-t border-ink/10 pt-4">
                  <button
                    onClick={() => handleComplete(b.id)}
                    disabled={busyId === b.id}
                    className="btn-secondary !py-2 !px-3 text-sm"
                  >
                    Mark completed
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

export default function AdminBookingsPage() {
  return (
    <RequireRole role="ADMIN">
      <AdminBookingsContent />
    </RequireRole>
  );
}
