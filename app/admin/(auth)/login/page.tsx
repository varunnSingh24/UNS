import type { Metadata } from "next";
import { connection } from "next/server";
import { LoginForm } from "@/components/admin/LoginForm";
import { adminPassword, DEMO_ADMIN_PASSWORD } from "@/lib/admin/auth";
import { DEMO_MODE } from "@/lib/config";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false, follow: false } };

// Reads the runtime environment (is a password set?), so it renders per request.
export const instant = false;

export default async function AdminLogin() {
  await connection();
  const configured = Boolean(adminPassword());
  const demo = DEMO_MODE && !process.env.ADMIN_PASSWORD;
  return (
    <main id="main" className="grid min-h-dvh place-items-center px-5">
      <div className="w-full max-w-sm">
        <p className="font-serif text-2xl font-light uppercase tracking-[0.3em]">Urban Nova</p>
        <p className="eyebrow mt-2">Reservations desk</p>
        <h1 className="mt-12 font-serif text-4xl font-light">Sign in</h1>
        {configured ? (
          <LoginForm />
        ) : (
          <p className="mt-6 text-sm leading-relaxed text-stone">
            The admin is switched off. Set <code className="text-champagne">ADMIN_PASSWORD</code> in your hosting environment to enable it.
          </p>
        )}
        {demo && (
          <p className="mt-8 border border-dashed border-champagne/40 p-4 text-xs leading-relaxed text-stone">
            Demo mode: the password is <code className="text-champagne">{DEMO_ADMIN_PASSWORD}</code>. Set ADMIN_PASSWORD to change it.
          </p>
        )}
      </div>
    </main>
  );
}
