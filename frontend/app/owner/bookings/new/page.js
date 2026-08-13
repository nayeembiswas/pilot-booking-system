"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import RequireRole from "../../../../components/RequireRole";
import VoyageLine from "../../../../components/VoyageLine";
import { useToast } from "../../../ToastContext";
import api from "../../../../lib/api";

function StepIndicator({ step }) {
  const steps = ["Select voyage", "Pay with coupon"];
  return (
    <div className="mb-6 flex items-center gap-3">
      {steps.map((label, i) => {
        const n = i + 1;
        const active = step === n;
        const done = step > n;
        return (
          <div key={label} className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full font-mono text-xs font-semibold ${
                  done ? "bg-beacon text-white" : active ? "bg-ink text-white" : "bg-ink/10 text-ink/40"
                }`}
              >
                {done ? "✓" : n}
              </span>
              <span className={`text-sm font-medium ${active || done ? "text-ink" : "text-ink/40"}`}>{label}</span>
            </div>
            {i < steps.length - 1 && <span className="h-px w-8 bg-ink/15" />}
          </div>
        );
      })}
    </div>
  );
}

function NewBookingContent() {
  const router = useRouter();
  const toast = useToast();
  const [vessels, setVessels] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [vesselId, setVesselId] = useState("");
  const [routeId, setRouteId] = useState("");
  const [loadingData, setLoadingData] = useState(true);

  const [booking, setBooking] = useState(null);
  const [couponCode, setCouponCode] = useState("");
  const [creating, setCreating] = useState(false);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [v, r] = await Promise.all([
          api.get("/vessels/my/approved"),
          api.get("/routes/active"),
        ]);
        setVessels(v.data);
        setRoutes(r.data);
      } catch (err) {
        toast.error(err.message);
      } finally {
        setLoadingData(false);
      }
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedRoute = routes.find((r) => String(r.id) === String(routeId));

  async function handleCreateBooking(e) {
    e.preventDefault();
    setCreating(true);
    try {
      const { data } = await api.post("/bookings", {
        vesselId: Number(vesselId),
        routeId: Number(routeId),
      });
      setBooking(data);
      toast.success("Booking created. Now apply a coupon to pay.");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCreating(false);
    }
  }

  async function handlePay(e) {
    e.preventDefault();
    setPaying(true);
    try {
      await api.post(`/bookings/${booking.id}/pay`, { couponCode });
      toast.success("Payment successful. Booking is awaiting admin approval.");
      router.push("/owner/bookings");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setPaying(false);
    }
  }

  if (loadingData) {
    return <p className="font-mono text-sm text-ink/40">Loading…</p>;
  }

  if (!booking) {
    return (
      <div className="mx-auto max-w-lg space-y-6">
        <div>
          <p className="eyebrow mb-1">New booking</p>
          <h1 className="text-2xl font-bold text-ink">Plot a voyage</h1>
        </div>

        <StepIndicator step={1} />

        {vessels.length === 0 ? (
          <div className="card p-6 text-sm text-ink/60">
            You have no <strong className="text-ink">approved</strong> vessels/vehicles yet. Add one from{" "}
            <span className="font-medium text-ink">My Vessels</span> and wait for admin approval before booking.
          </div>
        ) : (
          <form onSubmit={handleCreateBooking} className="card space-y-4 p-6">
            <div>
              <label className="label">Vessel / vehicle</label>
              <select required className="input" value={vesselId} onChange={(e) => setVesselId(e.target.value)}>
                <option value="">Select an approved vessel/vehicle</option>
                {vessels.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} ({v.registrationNumber})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Route</label>
              <select required className="input" value={routeId} onChange={(e) => setRouteId(e.target.value)}>
                <option value="">Select a route</option>
                {routes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.origin} → {r.destination} (৳{Number(r.serviceFee).toLocaleString()})
                  </option>
                ))}
              </select>
            </div>

            {selectedRoute && (
              <div className="rounded-md border border-beacon/20 bg-beacon-light px-4 py-3">
                <VoyageLine origin={selectedRoute.origin} destination={selectedRoute.destination} />
                <p className="mt-2 text-sm text-ink">
                  Service fee: <span className="font-semibold">৳{Number(selectedRoute.serviceFee).toLocaleString()}</span>
                </p>
              </div>
            )}

            <button type="submit" disabled={creating} className="btn-primary w-full">
              {creating ? "Creating booking…" : "Create booking"}
            </button>
          </form>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <p className="eyebrow mb-1">New booking</p>
        <h1 className="text-2xl font-bold text-ink">Pay with coupon</h1>
      </div>

      <StepIndicator step={2} />

      <div className="card p-6">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink/40">
          Booking #{booking.id} · {booking.vessel.name}
        </p>
        <VoyageLine origin={booking.route.origin} destination={booking.route.destination} size="lg" />
        <p className="mt-4 font-display text-3xl font-bold text-ink">
          ৳{Number(booking.feeAmount).toLocaleString()}
        </p>
        <p className="text-xs text-ink/40">Route fee to be covered by your coupon</p>
      </div>

      <form onSubmit={handlePay} className="card space-y-4 p-6">
        <div>
          <label className="label">Coupon code</label>
          <input
            required
            className="input data-mono"
            value={couponCode}
            onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
            placeholder="CPN-XXXXXXXX"
          />
        </div>
        <button type="submit" disabled={paying} className="btn-primary w-full">
          {paying ? "Applying coupon…" : "Apply coupon & pay"}
        </button>
      </form>

      <button
        onClick={() => router.push("/owner/bookings")}
        className="w-full text-center text-sm text-ink/45 hover:text-ink/70 hover:underline"
      >
        Pay later — go to my bookings
      </button>
    </div>
  );
}

export default function NewBookingPage() {
  return (
    <RequireRole role="OWNER">
      <NewBookingContent />
    </RequireRole>
  );
}
