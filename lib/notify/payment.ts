import type { BookingNotice } from "./types";

export const PAY_AT_CHECK_IN = "Pay at check-in";

/** How a guest paid for a booking entered in the admin. */
export const PAYMENT_METHODS = ["UPI", "Cash", "Bank transfer", "Card", PAY_AT_CHECK_IN, "Other"] as const;

/** How a confirmation describes the payment, for website and admin-entered bookings alike. */
export function paymentWords(b: Pick<BookingNotice, "paymentProvider" | "paymentMethod" | "paymentId">) {
  if (b.paymentProvider === "manual") {
    if (b.paymentMethod === PAY_AT_CHECK_IN) return { totalLabel: "To pay at check-in", note: "Payable when you arrive." };
    return { totalLabel: "Total paid", note: `Paid by ${b.paymentMethod ?? "arrangement"}${b.paymentId ? ` (ref ${b.paymentId})` : ""}.` };
  }
  return { totalLabel: "Total paid", note: `Payment ID ${b.paymentId}${b.paymentProvider === "mock" ? " (test mode)" : " via Razorpay"}.` };
}
