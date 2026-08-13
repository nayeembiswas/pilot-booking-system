"use client";

import { useEffect, useState } from "react";
import RequireRole from "../../../components/RequireRole";
import StatusBadge from "../../../components/StatusBadge";
import { useToast } from "../../ToastContext";
import api from "../../../lib/api";

function OwnerVesselsContent() {
  const toast = useToast();
  const [vessels, setVessels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", registrationNumber: "", type: "", description: "" });
  const [submitting, setSubmitting] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get("/vessels/my");
      setVessels(data);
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
      await api.post("/vessels", form);
      toast.success("Vessel/vehicle submitted for approval.");
      setForm({ name: "", registrationNumber: "", type: "", description: "" });
      setShowForm(false);
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-1">Fleet</p>
          <h1 className="text-2xl font-bold text-ink">My vessels/vehicles</h1>
        </div>
        <button onClick={() => setShowForm((s) => !s)} className="btn-primary">
          {showForm ? "Cancel" : "+ Add vessel/vehicle"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card space-y-4 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Name</label>
              <input required className="input" value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="MV Padma Star" />
            </div>
            <div>
              <label className="label">Registration number</label>
              <input required className="input" value={form.registrationNumber} onChange={(e) => update("registrationNumber", e.target.value)} placeholder="REG-VS-1001" />
            </div>
            <div>
              <label className="label">Type</label>
              <input required className="input" value={form.type} onChange={(e) => update("type", e.target.value)} placeholder="Cargo Ship / Truck / Ferry" />
            </div>
            <div>
              <label className="label">Description (optional)</label>
              <input className="input" value={form.description} onChange={(e) => update("description", e.target.value)} placeholder="Short description" />
            </div>
          </div>
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting ? "Submitting…" : "Submit for approval"}
          </button>
        </form>
      )}

      <div className="card overflow-hidden">
        {loading ? (
          <p className="p-5 font-mono text-sm text-ink/40">Loading…</p>
        ) : vessels.length === 0 ? (
          <p className="p-10 text-center text-sm text-ink/40">
            No vessels/vehicles yet. Add one above to get started.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-ink/10 bg-ink/[0.03] text-xs uppercase tracking-wide text-ink/45">
              <tr>
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">Registration</th>
                <th className="px-4 py-3 font-semibold">Type</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {vessels.map((v) => (
                <tr key={v.id}>
                  <td className="px-4 py-3.5 font-medium text-ink">{v.name}</td>
                  <td className="px-4 py-3.5 data-mono text-ink/60">{v.registrationNumber}</td>
                  <td className="px-4 py-3.5 text-ink/60">{v.type}</td>
                  <td className="px-4 py-3.5"><StatusBadge status={v.status} /></td>
                  <td className="px-4 py-3.5 text-ink/45">{v.rejectionReason || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default function OwnerVesselsPage() {
  return (
    <RequireRole role="OWNER">
      <OwnerVesselsContent />
    </RequireRole>
  );
}
