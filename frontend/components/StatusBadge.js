"use client";

// Status communicated the way a harbor uses signal colors: green/beacon = clear,
// amber/brass = caution or awaiting action, red/distress = stopped or rejected.
const SIGNAL_MAP = {
  // Vessel
  PENDING: { dot: "bg-brass", text: "text-brass" },
  APPROVED: { dot: "bg-beacon", text: "text-beacon-dark" },
  REJECTED: { dot: "bg-distress", text: "text-distress" },
  // Booking
  PENDING_APPROVAL: { dot: "bg-brass", text: "text-brass" },
  ASSIGNED: { dot: "bg-ink-light", text: "text-ink" },
  COMPLETED: { dot: "bg-beacon", text: "text-beacon-dark" },
  CANCELLED: { dot: "bg-ink/30", text: "text-ink/50" },
  // Payment
  PAID: { dot: "bg-beacon", text: "text-beacon-dark" },
  UNPAID: { dot: "bg-brass", text: "text-brass" },
  // Coupon
  ACTIVE: { dot: "bg-beacon", text: "text-beacon-dark" },
  USED: { dot: "bg-ink/30", text: "text-ink/50" },
  EXPIRED: { dot: "bg-distress", text: "text-distress" },
};

export default function StatusBadge({ status }) {
  const signal = SIGNAL_MAP[status] || { dot: "bg-ink/30", text: "text-ink/50" };
  return (
    <span className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wide ${signal.text}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${signal.dot}`} />
      {status?.replaceAll("_", " ")}
    </span>
  );
}
