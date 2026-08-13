"use client";

import { useEffect, useState } from "react";
import RequireRole from "../../../components/RequireRole";
import VoyageLine from "../../../components/VoyageLine";
import { useToast } from "../../ToastContext";
import api from "../../../lib/api";

function AdminRoutesContent() {
  const toast = useToast();
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ origin: "", destination: "", serviceFee: "", description: "" });
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get("/routes");
      setRoutes(data.sort((a, b) => b.id - a.id));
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

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post("/routes", { ...form, serviceFee: Number(form.serviceFee) });
      toast.success("Route created.");
      setForm({ origin: "", destination: "", serviceFee: "", description: "" });
      setShowForm(false);
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleActive(route) {
    setBusyId(route.id);
    try {
      await api.patch(`/routes/${route.id}/${route.active ? "deactivate" : "activate"}`);
      toast.success(route.active ? "Route deactivated." : "Route activated.");
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-1">Chart room</p>
          <h1 className="text-2xl font-bold text-ink">Route management</h1>
          <p className="text-sm text-ink/50">Create routes with fixed service fees.</p>
        </div>
        <button onClick={() => setShowForm((s) => !s)} className="btn-primary">
          {showForm ? "Cancel" : "+ Add route"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card space-y-4 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Origin</label>
              <input required className="input" value={form.origin} onChange={(e) => update("origin", e.target.value)} placeholder="Chattogram Port" />
            </div>
            <div>
              <label className="label">Destination</label>
              <input required className="input" value={form.destination} onChange={(e) => update("destination", e.target.value)} placeholder="Mongla Port" />
            </div>
            <div>
              <label className="label">Service fee (৳)</label>
              <input required type="number" min="0.01" step="0.01" className="input" value={form.serviceFee} onChange={(e) => update("serviceFee", e.target.value)} placeholder="15000" />
            </div>
            <div>
              <label className="label">Description (optional)</label>
              <input className="input" value={form.description} onChange={(e) => update("description", e.target.value)} placeholder="Standard sea pilot escort route" />
            </div>
          </div>
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting ? "Creating…" : "Create route"}
          </button>
        </form>
      )}

      <div className="card overflow-hidden">
        {loading ? (
          <p className="p-5 font-mono text-sm text-ink/40">Loading…</p>
        ) : routes.length === 0 ? (
          <p className="p-10 text-center text-sm text-ink/40">No routes yet.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-ink/10 bg-ink/[0.03] text-xs uppercase tracking-wide text-ink/45">
              <tr>
                <th className="px-4 py-3 font-semibold">Route</th>
                <th className="px-4 py-3 font-semibold">Fee</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {routes.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3.5">
                    <VoyageLine origin={r.origin} destination={r.destination} />
                    {r.description && <p className="mt-1 pl-[26px] text-xs text-ink/45">{r.description}</p>}
                  </td>
                  <td className="px-4 py-3.5 data-mono text-ink/70">৳{Number(r.serviceFee).toLocaleString()}</td>
                  <td className="px-4 py-3.5">
                    <span className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wide ${r.active ? "text-beacon-dark" : "text-ink/40"}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${r.active ? "bg-beacon" : "bg-ink/30"}`} />
                      {r.active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      onClick={() => toggleActive(r)}
                      disabled={busyId === r.id}
                      className="btn-secondary !py-1 !px-2.5 text-xs"
                    >
                      {r.active ? "Deactivate" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default function AdminRoutesPage() {
  return (
    <RequireRole role="ADMIN">
      <AdminRoutesContent />
    </RequireRole>
  );
}
