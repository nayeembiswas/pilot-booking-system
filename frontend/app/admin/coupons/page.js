"use client";

import { useEffect, useState } from "react";
import RequireRole from "../../../components/RequireRole";
import StatusBadge from "../../../components/StatusBadge";
import { useToast } from "../../ToastContext";
import api from "../../../lib/api";

function AdminCouponsContent() {
  const toast = useToast();
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ ownerId: "", amount: "", expiryDate: "" });
  const [submitting, setSubmitting] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get("/coupons");
      setCoupons(data.sort((a, b) => b.id - a.id));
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
      const { data } = await api.post("/coupons/issue", {
        ownerId: Number(form.ownerId),
        amount: Number(form.amount),
        expiryDate: form.expiryDate,
      });
      toast.success(`Coupon ${data.code} issued.`);
      setForm({ ownerId: "", amount: "", expiryDate: "" });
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
          <p className="eyebrow mb-1">Vouchers</p>
          <h1 className="text-2xl font-bold text-ink">Coupon management</h1>
          <p className="text-sm text-ink/50">Issue coupons to owners for service payment.</p>
        </div>
        <button onClick={() => setShowForm((s) => !s)} className="btn-primary">
          {showForm ? "Cancel" : "+ Issue coupon"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card space-y-4 p-5">
          <p className="text-xs text-ink/50">
            Tip: find the owner&apos;s account ID from Vessel management or the Bookings list — enter it below.
          </p>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label">Owner ID</label>
              <input required type="number" min="1" className="input" value={form.ownerId} onChange={(e) => update("ownerId", e.target.value)} placeholder="2" />
            </div>
            <div>
              <label className="label">Amount (৳)</label>
              <input required type="number" min="0.01" step="0.01" className="input" value={form.amount} onChange={(e) => update("amount", e.target.value)} placeholder="20000" />
            </div>
            <div>
              <label className="label">Expiry date</label>
              <input required type="date" className="input" value={form.expiryDate} onChange={(e) => update("expiryDate", e.target.value)} />
            </div>
          </div>
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting ? "Issuing…" : "Issue coupon"}
          </button>
        </form>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <p className="font-mono text-sm text-ink/40">Loading…</p>
        ) : coupons.length === 0 ? (
          <p className="text-sm text-ink/40">No coupons issued yet.</p>
        ) : (
          coupons.map((c) => (
            <div key={c.id} className="relative overflow-hidden rounded-lg border border-ink/10 bg-white shadow-card">
              <div className="flex items-center justify-between border-b border-dashed border-ink/15 px-4 py-3">
                <span className="data-mono text-sm font-semibold text-ink">{c.code}</span>
                <StatusBadge status={c.status} />
              </div>
              <span className="absolute left-[-6px] top-[42px] h-3 w-3 rounded-full bg-paper" />
              <span className="absolute right-[-6px] top-[42px] h-3 w-3 rounded-full bg-paper" />
              <div className="space-y-1 px-4 py-3 text-sm">
                <p className="text-ink/70">Owner: <span className="font-medium text-ink">{c.ownerName}</span></p>
                <p className="text-ink/70">Value: <span className="data-mono font-medium text-ink">৳{Number(c.amount).toLocaleString()}</span></p>
                <p className="text-ink/50 text-xs">Expires {c.expiryDate}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function AdminCouponsPage() {
  return (
    <RequireRole role="ADMIN">
      <AdminCouponsContent />
    </RequireRole>
  );
}
