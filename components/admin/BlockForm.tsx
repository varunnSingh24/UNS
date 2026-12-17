"use client";

import { useActionState, useEffect, useRef } from "react";
import { ProgressButton } from "@/components/ui/progress-button";
import { addBlock } from "@/lib/admin/actions";
import { LOCATIONS, STUDIOS } from "@/lib/studios";

export function BlockForm({ today }: { today: string }) {
  const [state, action, pending] = useActionState(addBlock, null);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) form.current?.reset();
  }, [state]);

  const field = "mt-2 w-full border border-alabaster/15 bg-obsidian px-3 py-2.5 text-sm outline-none [color-scheme:dark] focus:border-champagne";
  return (
    <form ref={form} action={action} className="grid gap-5 border border-alabaster/10 bg-obsidian-2 p-6 md:grid-cols-2 xl:grid-cols-[1.4fr_1fr_1fr_1.4fr_auto] xl:items-end">
      <div>
        <label htmlFor="studioSlug" className="label">Studio</label>
        <select id="studioSlug" name="studioSlug" required className={field} defaultValue="">
          <option value="" disabled>Choose…</option>
          {STUDIOS.map((s) => (
            <option key={s.slug} value={s.slug}>
              {s.name} · {LOCATIONS[s.location].short}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="checkIn" className="label">From (first night)</label>
        <input id="checkIn" name="checkIn" type="date" required min={today} className={field} />
      </div>
      <div>
        <label htmlFor="checkOut" className="label">Until (morning after)</label>
        <input id="checkOut" name="checkOut" type="date" required min={today} className={field} />
      </div>
      <div>
        <label htmlFor="reason" className="label">Reason</label>
        <input id="reason" name="reason" maxLength={120} placeholder="Maintenance, family visit…" className={field} />
      </div>
      <ProgressButton type="submit" size="md" pending={pending} pendingLabel="Blocking…" succeeded={state?.ok ? state : null} successLabel="Blocked">
        Block dates
      </ProgressButton>
      {(state?.error || state?.message) && (
        <p role={state.error ? "alert" : "status"} className={`text-sm md:col-span-2 xl:col-span-5 ${state.error ? "text-danger" : "text-success"}`}>
          {state.error ?? state.message}
        </p>
      )}
    </form>
  );
}
