import "server-only";
import { DEMO_MODE } from "../config";
import { createMemoryStore } from "./memory";
import { createPostgresStore } from "./postgres";
import type { BookingStore } from "./types";

export class NotConfiguredError extends Error {}

let store: BookingStore | null = null;

/** Postgres when DATABASE_URL is set; in-memory only in demo mode. */
export function getStore(): BookingStore {
  if (store) return store;
  const url = process.env.DATABASE_URL;
  if (url) store = createPostgresStore(url);
  else if (DEMO_MODE) store = createMemoryStore();
  else throw new NotConfiguredError("DATABASE_URL is required outside demo mode.");
  return store;
}

export * from "./types";
