import { formatShort } from "@/lib/dates";
import type { Booking } from "@/lib/store/types";
import { getStudio, LOCATIONS } from "@/lib/studios";
import { cn } from "@/lib/utils";

export function PageHeader({ title, eyebrow, children }: { title: string; eyebrow?: string; children?: React.ReactNode }) {
  return (
    <header className="mb-10 flex flex-wrap items-end justify-between gap-6">
      <div>
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <h1 className="font-serif text-4xl font-light md:text-5xl">{title}</h1>
      </div>
      {children}
    </header>
  );
}

export function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="border border-alabaster/10 bg-obsidian-2 p-5">
      <p className="label">{label}</p>
      <p className="mt-3 font-serif text-4xl font-light text-champagne">{value}</p>
      {hint && <p className="mt-1 text-xs text-ash">{hint}</p>}
    </div>
  );
}

const STATUS: Record<string, { label: string; cls: string }> = {
  confirmed: { label: "Confirmed", cls: "border-success/40 text-success" },
  pending: { label: "Paying now", cls: "border-champagne/50 text-champagne" },
  cancelled: { label: "Cancelled", cls: "border-alabaster/20 text-stone" },
  refunded: { label: "Auto-refunded", cls: "border-danger/40 text-danger" },
  expired: { label: "Expired hold", cls: "border-alabaster/15 text-ash" },
};

export function StatusBadge({ status }: { status: string }) {
  const s = STATUS[status] ?? { label: status, cls: "border-alabaster/20 text-stone" };
  return <span className={cn("inline-block whitespace-nowrap border px-2 py-0.5 text-[0.6rem] uppercase tracking-[0.16em]", s.cls)}>{s.label}</span>;
}

export function studioLabel(slug: string) {
  const s = getStudio(slug);
  return s ? `${s.name}` : slug;
}

export function studioSub(slug: string) {
  const s = getStudio(slug);
  return s ? `${s.code} · ${LOCATIONS[s.location].short}` : "";
}

export function stayLabel(b: Pick<Booking, "checkIn" | "checkOut">) {
  return `${formatShort(b.checkIn)} → ${formatShort(b.checkOut)}`;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="border border-dashed border-alabaster/15 px-6 py-10 text-center text-sm text-ash">{children}</p>;
}
