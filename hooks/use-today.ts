"use client";

import { useSyncExternalStore } from "react";
import { toISODate } from "@/lib/dates";

const noop = () => () => {};

/** Today's date on the client; `null` during server render so prerendered HTML never bakes in a stale date. */
export function useToday() {
  return useSyncExternalStore(noop, () => toISODate(new Date()), () => null);
}
