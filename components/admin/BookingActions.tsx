"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { cancelBooking, resendConfirmation } from "@/lib/admin/actions";
import { formatINR } from "@/lib/utils";

export function CancelForm({
  orderId,
  total,
  suggested,
  rule,
  provider,
}: {
  orderId: string;
  total: number;
  suggested: number;
  rule: string;
  provider: "razorpay" | "mock" | "manual";
}) {
  const [state, action, pending] = useActionState(cancelBooking, null);
  const [amount, setAmount] = useState(suggested);
  const [confirming, setConfirming] = useState(false);

  if (state?.ok) return <p role="status" className="border border-success/40 p-4 text-sm text-success">{state.message}</p>;

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="orderId" value={orderId} />
      <div>
        <label htmlFor="refundAmount" className="label">Refund amount (₹)</label>
        <div className="mt-2 flex items-center gap-3">
          <input
            id="refundAmount"
            name="refundAmount"
            type="number"
            min={0}
            max={total}
            step={1}
            value={amount}
            onChange={(e) => setAmount(Math.max(0, Math.min(total, Number(e.target.value) || 0)))}
            className="w-40 border border-alabaster/15 bg-transparent px-3 py-2.5 text-sm outline-none focus:border-champagne"
          />
          <button type="button" onClick={() => setAmount(total)} className="text-xs text-ash underline-offset-4 hover:text-champagne hover:underline">
            Full ({formatINR(total)})
          </button>
          <button type="button" onClick={() => setAmount(suggested)} className="text-xs text-ash underline-offset-4 hover:text-champagne hover:underline">
            Policy ({formatINR(suggested)})
          </button>
        </div>
        <p className="mt-2 text-xs text-ash">{rule}.</p>
      </div>
      <div>
        <label htmlFor="reason" className="label">Reason (for your records)</label>
        <input id="reason" name="reason" required maxLength={300} placeholder="Guest's plans changed" className="mt-2 w-full border border-alabaster/15 bg-transparent px-3 py-2.5 text-sm outline-none focus:border-champagne" />
      </div>
      <label className="flex items-center gap-3 text-sm text-stone">
        <input type="checkbox" name="notifyGuest" defaultChecked className="size-4 accent-[#C8A97E]" /> Email the guest a cancellation notice
      </label>
      {state?.error && <p role="alert" className="text-sm text-danger">{state.error}</p>}
      {confirming ? (
        <div className="border border-danger/40 p-4">
          <p className="text-sm">
            Cancel this booking{amount > 0 ? ` and refund ${formatINR(amount)}${provider === "razorpay" ? " through Razorpay" : provider === "manual" ? " (you pay it back to the guest yourself)" : " (test mode)"}` : " with no refund"}? The nights reopen on the website immediately. This can&rsquo;t be undone.
          </p>
          <div className="mt-4 flex gap-3">
            <Button type="submit" size="sm" disabled={pending} className="bg-danger text-obsidian hover:bg-danger/80">
              {pending ? "Cancelling…" : "Yes, cancel booking"}
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setConfirming(false)} disabled={pending}>
              Keep it
            </Button>
          </div>
        </div>
      ) : (
        <Button type="button" variant="outline" size="md" onClick={() => setConfirming(true)}>
          Cancel booking
        </Button>
      )}
    </form>
  );
}

export function ResendForm({ orderId }: { orderId: string }) {
  const [state, action, pending] = useActionState(resendConfirmation, null);
  return (
    <form action={action} className="flex flex-wrap items-center gap-4">
      <input type="hidden" name="orderId" value={orderId} />
      <Button type="submit" variant="outline" size="sm" disabled={pending}>
        {pending ? "Sending…" : "Resend confirmation"}
      </Button>
      {state?.message && <span role="status" className="text-xs text-success">{state.message}</span>}
      {state?.error && <span role="alert" className="text-xs text-danger">{state.error}</span>}
    </form>
  );
}
