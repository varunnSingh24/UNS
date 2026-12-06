import type { Metadata } from "next";
import { AdminNav } from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/admin/auth";
import { DEMO_MODE } from "@/lib/config";

export const metadata: Metadata = { title: { default: "Reservations", template: "%s · Admin" }, robots: { index: false, follow: false } };

// Every admin page is per-request and behind a login, so it blocks on the server by design.
export const instant = false;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[240px_1fr]">
      <AdminNav demo={DEMO_MODE && !process.env.DATABASE_URL} />
      <main id="main" className="min-w-0 px-5 pb-20 pt-6 md:px-10 lg:pt-10">
        {children}
      </main>
    </div>
  );
}
