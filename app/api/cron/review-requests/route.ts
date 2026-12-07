import { todayInIndia } from "@/lib/booking-server";
import { sendReviewRequestEmail } from "@/lib/notify/email";
import { getStore } from "@/lib/store";
import { getStudio } from "@/lib/studios";

/**
 * Runs daily (see vercel.json). Emails each guest whose stay ended, inviting them to
 * review it. Vercel calls this with `Authorization: Bearer $CRON_SECRET`.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return Response.json({ error: "CRON_SECRET is not set" }, { status: 503 });
  if (request.headers.get("authorization") !== `Bearer ${secret}`) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const store = getStore();
  const due = await store.dueReviewRequests(todayInIndia(), 14);
  let sent = 0;
  let failed = 0;
  for (const b of due) {
    const studio = getStudio(b.studioSlug);
    if (!studio || !b.reviewToken) continue;
    const status = await sendReviewRequestEmail({
      guestName: b.guestName,
      guestEmail: b.guestEmail,
      studioName: studio.name,
      checkIn: b.checkIn,
      checkOut: b.checkOut,
      reviewToken: b.reviewToken,
      reference: b.reference,
    });
    if (status === "failed") failed++;
    else {
      await store.markReviewRequested(b.orderId); // a failed send is retried tomorrow
      sent++;
    }
  }
  return Response.json({ due: due.length, sent, failed });
}
