import { connection } from "next/server";
import { BOOKING_WINDOW_DAYS, demoRanges, type Occupancy } from "@/lib/availability";
import { todayInIndia } from "@/lib/booking-server";
import { DEMO_MODE } from "@/lib/config";
import { addDays } from "@/lib/dates";
import { loadPricing } from "@/lib/prices";
import { getStore, NotConfiguredError } from "@/lib/store";
import { STUDIOS } from "@/lib/studios";

/** Occupied nights for every studio across the booking window. Always fresh. */
export async function GET() {
  await connection();
  const from = todayInIndia();
  const to = addDays(from, BOOKING_WINDOW_DAYS + 31);

  let occupancy: Occupancy = {};
  try {
    occupancy = await getStore().occupancy(from, to);
  } catch (err) {
    if (!(err instanceof NotConfiguredError)) {
      console.error("[availability]", err);
      return Response.json({ error: "Availability is temporarily unavailable." }, { status: 503 });
    }
  }
  if (DEMO_MODE) {
    for (const s of STUDIOS) occupancy[s.slug] = [...(occupancy[s.slug] ?? []), ...demoRanges(s.slug, from, to)];
  }

  // Prices travel with availability, so an open tab picks up a price change on its next refresh.
  const pricing = await loadPricing();

  return Response.json(
    { from, to, occupancy, pricing },
    { headers: { "Cache-Control": "no-store" } }
  );
}
