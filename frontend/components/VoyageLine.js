"use client";

/**
 * Signature element: renders a route as a plotted voyage — two waypoint
 * markers joined by a dashed track, echoing how a route is actually drawn
 * on a chart. Used anywhere a route/booking appears (route cards, booking
 * lists, the new-booking flow) so the metaphor stays consistent across the
 * app rather than being a one-off decoration.
 */
export default function VoyageLine({ origin, destination, size = "md" }) {
  const isLg = size === "lg";
  return (
    <div className="flex items-center gap-2">
      <span className={`shrink-0 rounded-full border-2 border-ink ${isLg ? "h-2.5 w-2.5" : "h-2 w-2"}`} />
      <span
        className="min-w-[16px] flex-1 border-t-2 border-dashed border-ink/30"
        style={{ maxWidth: isLg ? "64px" : "40px" }}
      />
      <span className={`shrink-0 rounded-full bg-beacon ${isLg ? "h-2.5 w-2.5" : "h-2 w-2"}`} />
      <span className={`ml-1 flex flex-wrap items-baseline gap-x-1.5 ${isLg ? "text-base" : "text-sm"}`}>
        <span className="font-medium text-ink">{origin}</span>
        <span className="text-ink/30">→</span>
        <span className="font-medium text-ink">{destination}</span>
      </span>
    </div>
  );
}
