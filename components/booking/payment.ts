"use client";

import type { Quote } from "@/lib/pricing";

export type OrderResponse = {
  mode: "razorpay" | "mock";
  keyId: string | null;
  orderId: string;
  amount: number;
  currency: string;
  holdMinutes: number;
  quote: Quote;
};

type RazorpaySuccess = { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string };

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  order_id: string;
  name: string;
  description: string;
  image?: string;
  prefill?: { name?: string; email?: string; contact?: string };
  notes?: Record<string, string>;
  theme?: { color?: string; backdrop_color?: string };
  modal?: { ondismiss?: () => void; confirm_close?: boolean };
  handler: (response: RazorpaySuccess) => void;
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => { open: () => void; on: (event: string, cb: (resp: unknown) => void) => void };
  }
}

let scriptPromise: Promise<void> | null = null;

function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve();
  scriptPromise ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      scriptPromise = null;
      reject(new Error("Could not load Razorpay. Check your connection and try again."));
    };
    document.body.appendChild(s);
  });
  return scriptPromise;
}

/** Opens Razorpay Checkout and resolves with the signed payment, or rejects if the guest closes it. */
export async function payWithRazorpay(
  order: OrderResponse,
  meta: { description: string; name: string; email: string; contact: string }
) {
  await loadRazorpay();
  return new Promise<{ orderId: string; paymentId: string; signature: string }>((resolve, reject) => {
    const rzp = new window.Razorpay!({
      key: order.keyId!,
      amount: order.amount,
      currency: order.currency,
      order_id: order.orderId,
      name: "Urban Nova Stays",
      description: meta.description,
      prefill: { name: meta.name, email: meta.email, contact: meta.contact },
      theme: { color: "#C8A97E", backdrop_color: "#0B0B0C" },
      modal: { ondismiss: () => reject(new Error("dismissed")), confirm_close: true },
      handler: (r) => resolve({ orderId: r.razorpay_order_id, paymentId: r.razorpay_payment_id, signature: r.razorpay_signature }),
    });
    rzp.on("payment.failed", () => reject(new Error("The payment didn't go through. You have not been charged.")));
    rzp.open();
  });
}

/** Builds an .ics file so the guest can drop the stay into any calendar. */
export function buildICS(opts: { reference: string; title: string; location: string; checkIn: string; checkOut: string; url: string }) {
  const d = (iso: string) => iso.replaceAll("-", "");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Urban Nova Stays//Booking//EN",
    "BEGIN:VEVENT",
    `UID:${opts.reference}@urbannovastays`,
    `DTSTART;VALUE=DATE:${d(opts.checkIn)}`,
    `DTEND;VALUE=DATE:${d(opts.checkOut)}`,
    `SUMMARY:${opts.title}`,
    `LOCATION:${opts.location}`,
    `DESCRIPTION:Booking ${opts.reference}. Directions: ${opts.url}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
