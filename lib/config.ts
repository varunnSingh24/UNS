import "server-only";

/**
 * Demo mode = simulated inventory, in-memory bookings and test payments, so the
 * site works with zero setup. On by default in development, off in production.
 * Override with DEMO_MODE=true|false (e.g. for a staging deploy without keys).
 */
export const IS_PROD = process.env.NODE_ENV === "production";
export const DEMO_MODE = process.env.DEMO_MODE ? process.env.DEMO_MODE === "true" : !IS_PROD;

/** Minutes a checkout holds the nights while the guest pays. */
export const HOLD_MINUTES = 15;
