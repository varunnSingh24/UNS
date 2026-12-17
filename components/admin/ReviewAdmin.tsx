"use client";

import { Eye, EyeOff, Star } from "lucide-react";
import { useActionState, useEffect, useRef } from "react";
import { ProgressButton } from "@/components/ui/progress-button";
import { importReview, replyToReview, requestReview, setReviewVisibility, toggleFeatured } from "@/lib/admin/actions";
import { LOCATIONS, STUDIOS } from "@/lib/studios";

export function ReplyForm({ id, initial }: { id: string; initial: string | null }) {
  const [state, action, pending] = useActionState(replyToReview, null);
  return (
    <form action={action} className="mt-4">
      <input type="hidden" name="id" value={id} />
      <label className="label" htmlFor={`reply-${id}`}>Your reply (shown publicly under the review)</label>
      <textarea
        id={`reply-${id}`}
        name="reply"
        rows={3}
        maxLength={600}
        defaultValue={initial ?? ""}
        placeholder="Thank you for staying with us…"
        className="mt-2 w-full resize-none border border-alabaster/15 bg-transparent p-3 text-sm outline-none focus:border-champagne"
      />
      <div className="mt-2 flex items-center gap-4">
        <ProgressButton type="submit" variant="outline" size="sm" pending={pending} pendingLabel="Saving…" succeeded={state?.ok ? state : null} successLabel="Saved">
          {initial ? "Update reply" : "Publish reply"}
        </ProgressButton>
        {state?.message && <span role="status" className="text-xs text-success">{state.message}</span>}
        {state?.error && <span role="alert" className="text-xs text-danger">{state.error}</span>}
      </div>
    </form>
  );
}

export function ReviewToggles({ id, status, featured }: { id: string; status: "published" | "hidden"; featured: boolean }) {
  return (
    <div className="flex flex-wrap gap-2">
      <form action={setReviewVisibility}>
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="status" value={status === "published" ? "hidden" : "published"} />
        <button type="submit" className="inline-flex items-center gap-2 border border-alabaster/15 px-3 py-2 text-[0.64rem] uppercase tracking-[0.16em] text-stone hover:border-champagne hover:text-champagne">
          {status === "published" ? <><EyeOff className="size-3.5" strokeWidth={1.5} /> Hide</> : <><Eye className="size-3.5" strokeWidth={1.5} /> Show again</>}
        </button>
      </form>
      <form action={toggleFeatured}>
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="featured" value={String(!featured)} />
        <button type="submit" aria-pressed={featured} className={`inline-flex items-center gap-2 border px-3 py-2 text-[0.64rem] uppercase tracking-[0.16em] ${featured ? "border-champagne text-champagne" : "border-alabaster/15 text-stone hover:border-champagne hover:text-champagne"}`}>
          <Star className="size-3.5" strokeWidth={1.5} fill={featured ? "currentColor" : "none"} /> {featured ? "Featured" : "Feature"}
        </button>
      </form>
    </div>
  );
}

export function InviteButton({ orderId, invited }: { orderId: string; invited: boolean }) {
  const [state, action, pending] = useActionState(requestReview, null);
  return (
    <form action={action} className="flex flex-wrap items-center gap-3">
      <input type="hidden" name="orderId" value={orderId} />
      <ProgressButton type="submit" variant="outline" size="sm" pending={pending} pendingLabel="Sending…" succeeded={state?.ok ? state : null} successLabel="Sent">
        {invited ? "Email again" : "Email invitation"}
      </ProgressButton>
      {state?.message && <span role="status" className="text-xs text-success">{state.message}</span>}
      {state?.error && <span role="alert" className="text-xs text-danger">{state.error}</span>}
    </form>
  );
}

export function ImportForm() {
  const [state, action, pending] = useActionState(importReview, null);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) form.current?.reset();
  }, [state]);
  const f = "mt-2 w-full border border-alabaster/15 bg-obsidian px-3 py-2.5 text-sm outline-none [color-scheme:dark] focus:border-champagne";
  return (
    <form ref={form} action={action} className="grid gap-5 border border-alabaster/10 bg-obsidian-2 p-6 md:grid-cols-2">
      <div>
        <label className="label" htmlFor="imp-studio">Studio</label>
        <select id="imp-studio" name="studioSlug" required defaultValue="" className={f}>
          <option value="" disabled>Choose…</option>
          {STUDIOS.map((s) => <option key={s.slug} value={s.slug}>{s.name} · {LOCATIONS[s.location].short}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="imp-source">Where was it left?</label>
        <select id="imp-source" name="source" required defaultValue="" className={f}>
          <option value="" disabled>Choose…</option>
          <option value="airbnb">Airbnb</option>
          <option value="google">Google</option>
          <option value="booking">Booking.com</option>
          <option value="other">Somewhere else</option>
        </select>
      </div>
      <div>
        <label className="label" htmlFor="imp-name">Guest name (as shown there)</label>
        <input id="imp-name" name="guestName" required maxLength={60} className={f} />
      </div>
      <div>
        <label className="label" htmlFor="imp-city">Guest city (optional)</label>
        <input id="imp-city" name="city" maxLength={40} className={f} />
      </div>
      <div>
        <label className="label" htmlFor="imp-rating">Rating</label>
        <select id="imp-rating" name="rating" required defaultValue="" className={f}>
          <option value="" disabled>Choose…</option>
          {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n > 1 ? "s" : ""}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="imp-month">Month of the stay</label>
        <input id="imp-month" name="stayMonth" type="month" required className={f} />
      </div>
      <div className="md:col-span-2">
        <label className="label" htmlFor="imp-title">Headline (optional)</label>
        <input id="imp-title" name="title" maxLength={80} className={f} />
      </div>
      <div className="md:col-span-2">
        <label className="label" htmlFor="imp-body">Review text (copy it exactly as written)</label>
        <textarea id="imp-body" name="body" required rows={5} maxLength={1500} className={`${f} resize-none`} />
      </div>
      <label className="flex items-start gap-3 text-sm text-stone md:col-span-2">
        <input type="checkbox" name="attest" className="mt-0.5 size-4 shrink-0 accent-[#C8A97E]" />
        <span>This is a real review from a real guest, copied unedited, and I&rsquo;m entitled to publish it. It will be labelled with where it came from.</span>
      </label>
      <div className="flex flex-wrap items-center gap-4 md:col-span-2">
        <ProgressButton type="submit" size="md" pending={pending} pendingLabel="Adding…" succeeded={state?.ok ? state : null} successLabel="Added">
          Add this review
        </ProgressButton>
        {state?.message && <span role="status" className="text-sm text-success">{state.message}</span>}
        {state?.error && <span role="alert" className="text-sm text-danger">{state.error}</span>}
      </div>
    </form>
  );
}
