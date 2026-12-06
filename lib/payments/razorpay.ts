import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

const KEY_ID = process.env.RAZORPAY_KEY_ID;
const KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;

/** Live/test Razorpay is used only when both keys are present; otherwise checkout runs in mock mode. */
export const razorpayEnabled = Boolean(KEY_ID && KEY_SECRET);
export const razorpayKeyId = KEY_ID ?? null;

export async function createOrder(amountPaise: number, receipt: string, notes: Record<string, string>) {
  if (!razorpayEnabled) {
    return { id: `order_mock_${randomBytes(7).toString("hex")}`, amount: amountPaise, currency: "INR" };
  }
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: authHeader(),
    },
    body: JSON.stringify({ amount: amountPaise, currency: "INR", receipt, notes }),
    cache: "no-store",
  });
  if (!res.ok) {
    console.error("[razorpay] order creation failed", res.status, await res.text());
    throw new Error("Payment gateway is unavailable. Please try again in a moment.");
  }
  return (await res.json()) as { id: string; amount: number; currency: string };
}

/** https://razorpay.com/docs/payments/server-integration/nodejs/payment-gateway/build-integration/#verify-payment-signature */
export function verifySignature(orderId: string, paymentId: string, signature: string) {
  if (!KEY_SECRET) return false;
  const expected = createHmac("sha256", KEY_SECRET).update(`${orderId}|${paymentId}`).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && timingSafeEqual(a, b);
}

function authHeader() {
  return `Basic ${Buffer.from(`${KEY_ID}:${KEY_SECRET}`).toString("base64")}`;
}

/** Verifies the X-Razorpay-Signature header on webhook deliveries. */
export function verifyWebhookSignature(rawBody: string, signature: string | null) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret || !signature) return false;
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Refunds a captured payment: in full, or `amountPaise` for a partial refund. */
export async function refundPayment(paymentId: string, notes: Record<string, string>, amountPaise?: number) {
  const res = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}/refund`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: authHeader() },
    body: JSON.stringify({ speed: "normal", notes, ...(amountPaise ? { amount: amountPaise } : {}) }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Razorpay refund failed (${res.status}): ${await res.text()}`);
  return (await res.json()) as { id: string };
}

/** Pulls the order back from Razorpay so the paid amount can't be tampered with client-side. */
export async function fetchOrderAmount(orderId: string) {
  const res = await fetch(`https://api.razorpay.com/v1/orders/${encodeURIComponent(orderId)}`, {
    headers: { Authorization: authHeader() },
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Could not verify the payment with Razorpay.");
  const order = (await res.json()) as { amount: number; status: string };
  return order;
}
