"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import RequireRole from "../../../components/RequireRole";
import VoyageLine from "../../../components/VoyageLine";
import { useToast } from "../../ToastContext";
import api from "../../../lib/api";

function OwnerRoutesContent() {
  const toast = useToast();
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const { data } = await api.get("/routes/active");
        setRoutes(data);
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
    <div className="space-y-6">
      <div>
        <p className="eyebrow mb-1">Chart</p>
        <h1 className="text-2xl font-bold text-ink">Available routes</h1>
        <p className="text-sm text-ink/50">Fixed service fees set by the admin.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <p className="font-mono text-sm text-ink/40">Loading…</p>
        ) : routes.length === 0 ? (
          <p className="text-sm text-ink/40">No active routes available right now.</p>
        ) : (
          routes.map((r) => (
            <div key={r.id} className="card flex flex-col justify-between p-5">
              <div>
                <VoyageLine origin={r.origin} destination={r.destination} />
                {r.description && <p className="mt-3 text-sm text-ink/55">{r.description}</p>}
                <p className="mt-4 font-display text-2xl font-bold text-beacon-dark">
                  ৳{Number(r.serviceFee).toLocaleString()}
                </p>
              </div>
              <Link href="/owner/bookings/new" className="btn-secondary mt-5 w-full">
                Book this route
              </Link>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function OwnerRoutesPage() {
  return (
    <RequireRole role="OWNER">
      <OwnerRoutesContent />
    </RequireRole>
  );
}
