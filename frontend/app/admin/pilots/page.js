"use client";

import { useEffect, useState } from "react";
import RequireRole from "../../../components/RequireRole";
import { useToast } from "../../ToastContext";
import api from "../../../lib/api";

function AdminPilotsContent() {
  const toast = useToast();
  const [pilots, setPilots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ fullName: "", licenseNumber: "", phone: "", email: "" });
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get("/pilots");
      setPilots(data.sort((a, b) => b.id - a.id));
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
      await api.post("/pilots", form);
      toast.success("Pilot/service provider added.");
      setForm({ fullName: "", licenseNumber: "", phone: "", email: "" });
      setShowForm(false);
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleAvailability(pilot) {
    setBusyId(pilot.id);
    try {
      await api.patch(`/pilots/${pilot.id}/availability`, null, {
        params: { available: !pilot.available },
      });
      toast.success(pilot.available ? "Marked unavailable." : "Marked available.");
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
          <p className="eyebrow mb-1">Roster</p>
          <h1 className="text-2xl font-bold text-ink">Pilot/service provider management</h1>
          <p className="text-sm text-ink/50">Manage the pool of pilots available for assignment.</p>
        </div>
        <button onClick={() => setShowForm((s) => !s)} className="btn-primary">
          {showForm ? "Cancel" : "+ Add pilot"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card space-y-4 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Full name</label>
              <input required className="input" value={form.fullName} onChange={(e) => update("fullName", e.target.value)} placeholder="Captain Rafiqul Islam" />
            </div>
            <div>
              <label className="label">License number</label>
              <input required className="input" value={form.licenseNumber} onChange={(e) => update("licenseNumber", e.target.value)} placeholder="LIC-PL-001" />
            </div>
            <div>
              <label className="label">Phone</label>
              <input className="input" value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="01911111111" />
            </div>
            <div>
              <label className="label">Email</label>
              <input type="email" className="input" value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="pilot@example.com" />
            </div>
          </div>
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting ? "Adding…" : "Add pilot"}
          </button>
        </form>
      )}

      <div className="card overflow-hidden">
        {loading ? (
          <p className="p-5 font-mono text-sm text-ink/40">Loading…</p>
        ) : pilots.length === 0 ? (
          <p className="p-10 text-center text-sm text-ink/40">No pilots/service providers yet.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-ink/10 bg-ink/[0.03] text-xs uppercase tracking-wide text-ink/45">
              <tr>
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">License</th>
                <th className="px-4 py-3 font-semibold">Contact</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {pilots.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3.5 font-medium text-ink">{p.fullName}</td>
                  <td className="px-4 py-3.5 data-mono text-ink/60">{p.licenseNumber}</td>
                  <td className="px-4 py-3.5 text-ink/60">{p.phone || p.email || "—"}</td>
                  <td className="px-4 py-3.5">
                    <span className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wide ${p.available ? "text-beacon-dark" : "text-ink/40"}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${p.available ? "bg-beacon" : "bg-ink/30"}`} />
                      {p.available ? "Available" : "Unavailable"}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      onClick={() => toggleAvailability(p)}
                      disabled={busyId === p.id}
                      className="btn-secondary !py-1 !px-2.5 text-xs"
                    >
                      {p.available ? "Mark unavailable" : "Mark available"}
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

export default function AdminPilotsPage() {
  return (
    <RequireRole role="ADMIN">
      <AdminPilotsContent />
    </RequireRole>
  );
}
