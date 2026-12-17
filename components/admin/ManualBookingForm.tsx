"use client";

import { useActionState, useMemo, useState } from "react";
import { useAvailability } from "@/components/layout/AvailabilityContext";
import { PillGroup } from "@/components/ui/pill-group";
import { ProgressButton } from "@/components/ui/progress-button";
import { Switch } from "@/components/ui/switch";
import { createManualBooking } from "@/lib/admin/actions";
import { dayNumber, isValidISODate, nightsBetween } from "@/lib/dates";
import { PAY_AT_CHECK_IN, PAYMENT_METHODS } from "@/lib/notify/payment";
import { quoteStay, type Pricing } from "@/lib/pricing";
import { getStudio, LOCATIONS, STUDIOS } from "@/lib/studios";
import { formatINR } from "@/lib/utils";

const field = "mt-2 w-full border border-alabaster/15 bg-obsidian px-3 py-2.5 text-sm outline-none [color-scheme:dark] focus:border-champagne";
const CODES = ["+91", "+971", "+1", "+44", "+65", "+61"];

/** A booking taken by phone, WhatsApp or in person. */
export function ManualBookingForm({ pricing, today }: { pricing: Pricing; today: string }) {
  const [state, action, pending] = useActionState(createManualBooking, null);
  const { ready, isRangeAvailable } = useAvailability();
  const [slug, setSlug] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<(typeof PAYMENT_METHODS)[number]>("UPI");

  const studio = slug ? getStudio(slug) : undefined;
  const datesOk = isValidISODate(checkIn) && isValidISODate(checkOut) && dayNumber(checkOut) > dayNumber(checkIn);
  const quote = useMemo(() => (studio && datesOk ? quoteStay(pricing, studio.slug, checkIn, checkOut) : null), [pricing, studio, datesOk, checkIn, checkOut]);
  const taken = Boolean(studio && datesOk && ready && !isRangeAvailable(studio.slug, checkIn, checkOut));

  return (
    <form action={action} className="space-y-8">
      <fieldset className="grid gap-5 border border-alabaster/10 bg-obsidian-2 p-6 md:grid-cols-2 xl:grid-cols-4">
        <legend className="label px-1">Stay</legend>
        <div className="xl:col-span-2">
          <label htmlFor="mb-studio" className="label">Studio</label>
          <select id="mb-studio" name="studioSlug" required value={slug} onChange={(e) => setSlug(e.target.value)} className={field}>
            <option value="" disabled>Choose…</option>
            {STUDIOS.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.name} · {LOCATIONS[s.location].short}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="mb-in" className="label">Check-in</label>
          <input id="mb-in" name="checkIn" type="date" required value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className={field} />
        </div>
        <div>
          <label htmlFor="mb-out" className="label">Check-out</label>
          <input id="mb-out" name="checkOut" type="date" required min={checkIn || today} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} className={field} />
        </div>
        <div>
          <label htmlFor="mb-guests" className="label">Guests</label>
          <input id="mb-guests" name="guests" type="number" required min={1} max={studio?.maxGuests ?? 10} defaultValue={2} className={field} />
          {studio && <p className="mt-1 text-xs text-ash">Up to {studio.maxGuests} at {studio.name}</p>}
        </div>
        <div className="md:col-span-2 xl:col-span-3 xl:self-end">
          {datesOk && (
            <p className={`text-sm ${taken ? "text-danger" : "text-stone"}`}>
              {nightsBetween(checkIn, checkOut)} night{nightsBetween(checkIn, checkOut) === 1 ? "" : "s"}
              {taken && " · Some of these nights already show as booked or blocked."}
            </p>
          )}
        </div>
      </fieldset>

      <fieldset className="grid gap-5 border border-alabaster/10 bg-obsidian-2 p-6 md:grid-cols-2 xl:grid-cols-3">
        <legend className="label px-1">Guest</legend>
        <div>
          <label htmlFor="mb-name" className="label">Full name</label>
          <input id="mb-name" name="guestName" required maxLength={80} autoComplete="off" className={field} />
        </div>
        <div>
          <label htmlFor="mb-phone" className="label">Phone / WhatsApp</label>
          <div className="flex gap-2">
            <select name="countryCode" defaultValue="+91" aria-label="Country code" className={`${field} w-24 shrink-0`}>
              {CODES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input id="mb-phone" name="phone" type="tel" inputMode="tel" required placeholder="98765 43210" className={field} />
          </div>
        </div>
        <div>
          <label htmlFor="mb-email" className="label">Email <span className="normal-case tracking-normal text-ash/70">(optional)</span></label>
          <input id="mb-email" name="email" type="email" inputMode="email" autoComplete="off" className={field} />
        </div>
        <div className="md:col-span-2 xl:col-span-3">
          <label htmlFor="mb-notes" className="label">Notes <span className="normal-case tracking-normal text-ash/70">(optional, the guest sees these on their confirmation)</span></label>
          <textarea id="mb-notes" name="notes" rows={2} maxLength={500} placeholder="Early check-in, airport pickup…" className={`${field} resize-none`} />
        </div>
      </fieldset>

      <fieldset className="grid gap-5 border border-alabaster/10 bg-obsidian-2 p-6 md:grid-cols-2 xl:grid-cols-3">
        <legend className="label px-1">Payment</legend>
        <div className="md:col-span-2 xl:col-span-3">
          <p className="label">How they paid</p>
          <PillGroup
            name="paymentMethod"
            label="How they paid"
            value={method}
            onChange={setMethod}
            options={PAYMENT_METHODS.map((m) => ({ value: m, label: m }))}
            className="mt-2"
          />
        </div>
        <div>
          <label htmlFor="mb-amount" className="label">{method === PAY_AT_CHECK_IN ? "Amount due (₹, incl. GST)" : "Amount received (₹, incl. GST)"}</label>
          <input id="mb-amount" name="amount" type="number" inputMode="numeric" required min={0} step={1} value={amount} onChange={(e) => setAmount(e.target.value)} className={field} />
          {quote && (
            <p className="mt-1 text-xs text-ash">
              Website price: {formatINR(quote.total)}{" "}
              <button type="button" onClick={() => setAmount(String(quote.total))} className="text-champagne underline-offset-4 hover:underline">
                Use this
              </button>
            </p>
          )}
        </div>
        <div>
          <label htmlFor="mb-ref" className="label">Payment reference <span className="normal-case tracking-normal text-ash/70">(optional)</span></label>
          <input id="mb-ref" name="paymentRef" maxLength={60} placeholder="UPI ref, receipt no." className={field} />
        </div>
      </fieldset>

      <Switch name="sendConfirmation" defaultChecked className="max-w-2xl">
        Send the guest their confirmation on WhatsApp, and by email if you added one. It&rsquo;s the same message website guests get, with the booking reference and directions.
      </Switch>

      <div className="flex flex-wrap items-center gap-5">
        <ProgressButton type="submit" size="lg" pending={pending} pendingLabel="Adding…" expected={3}>
          Add booking
        </ProgressButton>
        {state?.error && <p role="alert" className="text-sm text-danger">{state.error}</p>}
      </div>
    </form>
  );
}
