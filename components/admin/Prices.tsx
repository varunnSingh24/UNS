"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { PillGroup } from "@/components/ui/pill-group";
import { ProgressButton } from "@/components/ui/progress-button";
import { addSpecialRate, saveRates } from "@/lib/admin/actions";
import { gstRateFor, type RateCard } from "@/lib/pricing";
import { LOCATIONS, STUDIOS } from "@/lib/studios";
import { formatINR } from "@/lib/utils";

const field = "w-full border border-alabaster/15 bg-obsidian px-3 py-2.5 text-sm outline-none [color-scheme:dark] focus:border-champagne";
const MODES = [
  { value: "fixed", label: "Set to ₹" },
  { value: "percent", label: "Change by %" },
] as const;
const withGst = (n: number) => (n > 0 ? n + Math.round(n * gstRateFor(n)) : 0);

function Message({ state }: { state: { error?: string; message?: string } | null }) {
  if (!state?.error && !state?.message) return null;
  return (
    <p role={state.error ? "alert" : "status"} className={`text-sm ${state.error ? "text-danger" : "text-success"}`}>
      {state.error ?? state.message}
    </p>
  );
}

/** Every studio's weekday and weekend price, saved together. */
export function RatesForm({ rates, saved }: { rates: Record<string, RateCard>; saved: string[] }) {
  const [state, action, pending] = useActionState(saveRates, null);
  const [values, setValues] = useState(() =>
    Object.fromEntries(STUDIOS.map((s) => [s.slug, { rate: String(rates[s.slug]?.rate ?? ""), weekend: String(rates[s.slug]?.weekendRate ?? "") }]))
  );
  const set = (slug: string, key: "rate" | "weekend", v: string) => setValues((all) => ({ ...all, [slug]: { ...all[slug], [key]: v } }));

  return (
    <form action={action} className="border border-alabaster/10 bg-obsidian-2">
      <div className="overflow-x-auto" data-lenis-prevent>
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-alabaster/10 text-[0.6rem] uppercase tracking-[0.18em] text-ash">
              <th className="px-5 py-3 font-medium">Studio</th>
              <th className="px-3 py-3 font-medium">Sun–Thu nights (₹)</th>
              <th className="px-3 py-3 font-medium">Fri &amp; Sat nights (₹)</th>
            </tr>
          </thead>
          <tbody>
            {STUDIOS.map((s) => {
              const v = values[s.slug];
              return (
                <tr key={s.slug} className="border-b border-alabaster/5 last:border-b-0">
                  <td className="px-5 py-3 align-top">
                    {s.name}
                    <span className="block text-[0.6rem] uppercase tracking-[0.16em] text-ash">{LOCATIONS[s.location].short}</span>
                    {!saved.includes(s.slug) && <span className="mt-1 block text-xs text-champagne">Not set yet: still the starter price</span>}
                  </td>
                  {(["rate", "weekend"] as const).map((key) => (
                    <td key={key} className="px-3 py-3 align-top">
                      <input
                        name={`${key}:${s.slug}`}
                        type="number"
                        inputMode="numeric"
                        min={500}
                        step={1}
                        required
                        value={v[key]}
                        onChange={(e) => set(s.slug, key, e.target.value)}
                        aria-label={`${s.name}, ${key === "rate" ? "Sunday to Thursday" : "Friday and Saturday"} price per night`}
                        className={field}
                      />
                      <span className="mt-1 block text-xs text-ash">Guest pays {formatINR(withGst(Number(v[key]) || 0))} with GST</span>
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center gap-5 border-t border-alabaster/10 p-5">
        <ProgressButton type="submit" size="md" pending={pending} pendingLabel="Saving…" succeeded={state?.ok ? state : null} successLabel="Saved">
          Save prices
        </ProgressButton>
        <Message state={state} />
      </div>
    </form>
  );
}

/** A price for chosen dates: a set nightly price, or the normal price up or down by a percentage. */
export function SpecialRateForm({ today }: { today: string }) {
  const [state, action, pending] = useActionState(addSpecialRate, null);
  const [mode, setMode] = useState<"fixed" | "percent">("fixed");
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) form.current?.reset();
  }, [state]);

  return (
    <form ref={form} action={action} className="grid gap-5 border border-alabaster/10 bg-obsidian-2 p-6 md:grid-cols-2 xl:grid-cols-[1.4fr_1fr_1fr_1.5fr_1fr]">
      <div>
        <label htmlFor="sp-studio" className="label">Studio</label>
        <select id="sp-studio" name="studioSlug" required defaultValue="" className={`mt-2 ${field}`}>
          <option value="" disabled>Choose…</option>
          <option value="all">All studios</option>
          {STUDIOS.map((s) => (
            <option key={s.slug} value={s.slug}>
              {s.name} · {LOCATIONS[s.location].short}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="sp-in" className="label">First night</label>
        <input id="sp-in" name="checkIn" type="date" required min={today} className={`mt-2 ${field}`} />
      </div>
      <div>
        <label htmlFor="sp-out" className="label">Until (morning after)</label>
        <input id="sp-out" name="checkOut" type="date" required min={today} className={`mt-2 ${field}`} />
      </div>
      <fieldset>
        <legend className="label">Price</legend>
        <PillGroup
          name="mode"
          label="Kind of special price"
          value={mode}
          onChange={setMode}
          options={MODES}
          className="mt-2 gap-0"
          itemClassName="flex-1 px-2 py-2"
        />
        <div className="mt-2 flex">
          <input
            name="value"
            type="number"
            inputMode="numeric"
            required
            step={1}
            placeholder={mode === "fixed" ? "18000" : "20 or -15"}
            aria-label={mode === "fixed" ? "Nightly price in rupees" : "Percentage change, for example 20 or -15"}
            className={field}
          />
        </div>
        <p className="mt-1 text-xs text-ash">{mode === "fixed" ? "Per night, before GST, every night in the range." : "Up (20) or down (−15) from the normal price."}</p>
      </fieldset>
      <div>
        <label htmlFor="sp-label" className="label">Name <span className="normal-case tracking-normal text-ash/70">(optional)</span></label>
        <input id="sp-label" name="label" maxLength={40} placeholder="Diwali" className={`mt-2 ${field}`} />
      </div>
      <div className="flex flex-wrap items-center gap-5 md:col-span-2 xl:col-span-5">
        <ProgressButton type="submit" size="md" pending={pending} pendingLabel="Adding…" succeeded={state?.ok ? state : null} successLabel="Added">
          Add special price
        </ProgressButton>
        <Message state={state} />
      </div>
    </form>
  );
}
