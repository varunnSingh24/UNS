"use client";

import { ArrowUpRight, Check } from "lucide-react";
import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { submitReview } from "@/lib/review-actions";
import { TRIP_LABELS } from "@/lib/review-format";
import { cn } from "@/lib/utils";

const WORDS = ["", "Not for us", "Could be better", "Good", "Really good", "Exceptional"];

export function ReviewForm({ token, studioName, stayLabel, defaultName, googleUrl }: { token: string; studioName: string; stayLabel: string; defaultName: string; googleUrl: string }) {
  const [state, action, pending] = useActionState(submitReview, null);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [body, setBody] = useState("");
  // Every field is tracked in state: React clears untracked fields after a form action, which would
  // wipe what the guest typed whenever validation asks them to fix one thing.
  const [title, setTitle] = useState("");
  const [name, setName] = useState(defaultName);
  const [city, setCity] = useState("");
  const [trip, setTrip] = useState("");
  const [consent, setConsent] = useState(false);
  const fe = state?.fieldErrors ?? {};
  const shown = hover || rating;

  if (state?.ok) {
    return (
      <div role="status" className="border border-champagne/40 bg-obsidian-2 p-8 md:p-12">
        <span className="mb-8 grid size-14 place-items-center border border-champagne text-champagne">
          <Check className="size-6" strokeWidth={1.25} />
        </span>
        <h2 className="font-serif text-4xl font-light md:text-5xl">Thank you. It means a great deal.</h2>
        <p className="mt-5 max-w-lg text-base leading-relaxed text-stone">
          Your review is live now, marked as a verified stay. Someone from our team reads every one, and we&rsquo;ll reply
          to you personally{(state.rating ?? 5) <= 3 ? ", and we'll look hard at what we can do better" : ""}.
        </p>
        {googleUrl && (
          <a href={googleUrl} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex items-center gap-2 text-[0.7rem] uppercase tracking-[0.22em] text-champagne hover:underline">
            If you like, share it on Google too <ArrowUpRight className="size-4" strokeWidth={1.25} />
          </a>
        )}
      </div>
    );
  }

  const field = "w-full border-0 border-b border-alabaster/20 bg-transparent px-0 py-3 text-base text-alabaster placeholder:text-ash/60 transition-colors focus:border-champagne focus:outline-none aria-[invalid=true]:border-danger";

  return (
    <form action={action} noValidate className="space-y-10">
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="rating" value={rating || ""} />

      <fieldset>
        <legend className="label">Overall, how was {studioName}?</legend>
        <div className="mt-4 flex items-center gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              aria-label={`${n} star${n > 1 ? "s" : ""}: ${WORDS[n]}`}
              aria-pressed={rating === n}
              onClick={() => setRating(n)}
              onMouseEnter={() => setHover(n)}
              onFocus={() => setHover(n)}
              onBlur={() => setHover(0)}
              className="grid size-12 place-items-center transition-transform duration-300 hover:scale-110"
            >
              <svg viewBox="0 0 24 24" className={cn("size-9 transition-colors duration-300", n <= shown ? "fill-champagne" : "fill-alabaster/15")}>
                <path d="M12 2.5l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.4l-5.9 3.3 1.2-6.6L2.5 9.5l6.6-.9L12 2.5z" />
              </svg>
            </button>
          ))}
          <span className="ml-4 font-serif text-2xl font-light italic text-champagne-soft" aria-live="polite">{WORDS[shown]}</span>
        </div>
        {fe.rating && <p className="mt-2 text-xs text-danger">{fe.rating}</p>}
      </fieldset>

      <div>
        <label htmlFor="title" className="label">A headline <span className="normal-case tracking-normal text-ash/70">(optional)</span></label>
        <input id="title" name="title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} placeholder="Sunsets from the loft" className={field} aria-invalid={Boolean(fe.title)} />
        {fe.title && <p className="mt-2 text-xs text-danger">{fe.title}</p>}
      </div>

      <div>
        <label htmlFor="body" className="label">Your stay, in your words</label>
        <textarea
          id="body"
          name="body"
          rows={6}
          maxLength={1500}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="What stood out? What did you love? Is there anything we could do better?"
          className={cn(field, "resize-none leading-relaxed")}
          aria-invalid={Boolean(fe.body)}
        />
        <div className="mt-1 flex justify-between text-xs">
          <span className="text-danger">{fe.body}</span>
          <span className="text-ash">{body.length} / 1500</span>
        </div>
      </div>

      <fieldset>
        <legend className="label">What kind of trip was it? <span className="normal-case tracking-normal text-ash/70">(optional)</span></legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {(Object.keys(TRIP_LABELS) as (keyof typeof TRIP_LABELS)[]).map((k) => (
            <label key={k} className="cursor-pointer">
              <input type="radio" name="tripType" value={k} checked={trip === k} onChange={() => setTrip(k)} className="peer sr-only" />
              <span className="inline-block border border-alabaster/15 px-4 py-2.5 text-[0.68rem] uppercase tracking-[0.18em] text-stone transition-colors peer-checked:border-champagne peer-checked:bg-champagne peer-checked:text-obsidian peer-focus-visible:outline peer-focus-visible:outline-1 peer-focus-visible:outline-champagne">
                {TRIP_LABELS[k]}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <label htmlFor="displayName" className="label">Name to show</label>
          <input id="displayName" name="displayName" value={name} onChange={(e) => setName(e.target.value)} maxLength={30} className={field} aria-invalid={Boolean(fe.displayName)} />
          {fe.displayName && <p className="mt-2 text-xs text-danger">{fe.displayName}</p>}
        </div>
        <div>
          <label htmlFor="city" className="label">Where are you from? <span className="normal-case tracking-normal text-ash/70">(optional)</span></label>
          <input id="city" name="city" value={city} onChange={(e) => setCity(e.target.value)} maxLength={40} placeholder="Mumbai" className={field} autoComplete="address-level2" />
        </div>
      </div>

      <div>
        <label className="flex cursor-pointer items-start gap-3 text-sm text-stone">
          <input type="checkbox" name="consent" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 size-4 shrink-0 accent-[#C8A97E]" aria-invalid={Boolean(fe.consent)} />
          <span>I&rsquo;m happy for Urban Nova Stays to publish this review, with the name above, as written, on the website.</span>
        </label>
        {fe.consent && <p className="mt-2 text-xs text-danger">{fe.consent}</p>}
      </div>

      {state?.error && !Object.keys(fe).length && <p role="alert" className="text-sm text-danger">{state.error}</p>}

      <div className="flex flex-wrap items-center gap-6">
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Publishing…" : "Publish my review"}
        </Button>
        <p className="text-xs text-ash">{stayLabel}</p>
      </div>
    </form>
  );
}
