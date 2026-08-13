"use client";

import { useEffect, useState } from "react";
import RequireRole from "../../../components/RequireRole";
import StatusBadge from "../../../components/StatusBadge";
import { useToast } from "../../ToastContext";
import api from "../../../lib/api";

function AdminVesselsContent() {
  const toast = useToast();
  const [vessels, setVessels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("PENDING");
  const [busyId, setBusyId] = useState(null);
  const [rejectReasons, setRejectReasons] = useState({});

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get("/vessels");
      setVessels(data.sort((a, b) => b.id - a.id));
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
    setBusyId(id);
    try {
      await api.patch(`/vessels/${id}/approve`);
      toast.success("Vessel/vehicle approved.");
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
      await api.patch(`/vessels/${id}/reject`, { reason: rejectReasons[id] || "Did not meet requirements" });
      toast.success("Vessel/vehicle rejected.");
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  }

  const filtered = filter === "ALL" ? vessels : vessels.filter((v) => v.status === filter);

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow mb-1">Fleet registry</p>
        <h1 className="text-2xl font-bold text-ink">Vessel/vehicle management</h1>
        <p className="text-sm text-ink/50">Approve or reject owner-submitted vessels and vehicles.</p>
      </div>

      <div className="flex gap-2">
        {["PENDING", "APPROVED", "REJECTED", "ALL"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
              filter === f ? "bg-ink text-white" : "bg-white text-ink/55 border border-ink/10 hover:bg-ink/5"
            }`}
          >
            {f === "ALL" ? "All" : f.charAt(0) + f.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {loading ? (
          <p className="font-mono text-sm text-ink/40">Loading…</p>
        ) : filtered.length === 0 ? (
          <div className="card p-10 text-center text-sm text-ink/40">No vessels/vehicles in this view.</div>
        ) : (
          filtered.map((v) => (
            <div key={v.id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-ink">{v.name}</p>
                  <p className="text-sm text-ink/50">
                    {v.type} · <span className="data-mono">{v.registrationNumber}</span>
                  </p>
                  <p className="text-sm text-ink/50">Owner: {v.ownerName} ({v.ownerEmail})</p>
                  {v.description && <p className="mt-1 text-sm text-ink/60">{v.description}</p>}
                </div>
                <StatusBadge status={v.status} />
              </div>

              {v.status === "PENDING" && (
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-ink/10 pt-4">
                  <input
                    className="input max-w-xs"
                    placeholder="Rejection reason (optional)"
                    value={rejectReasons[v.id] || ""}
                    onChange={(e) => setRejectReasons((prev) => ({ ...prev, [v.id]: e.target.value }))}
                  />
                  <button
                    onClick={() => handleApprove(v.id)}
                    disabled={busyId === v.id}
                    className="btn-primary !py-2 !px-3 text-sm"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleReject(v.id)}
                    disabled={busyId === v.id}
                    className="btn-danger !py-2 !px-3 text-sm"
                  >
                    Reject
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

export default function AdminVesselsPage() {
  return (
    <RequireRole role="ADMIN">
      <AdminVesselsContent />
    </RequireRole>
  );
}
