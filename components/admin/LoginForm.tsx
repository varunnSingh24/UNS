"use client";

import { useActionState } from "react";
import { ProgressButton } from "@/components/ui/progress-button";
import { login } from "@/lib/admin/actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="mt-8 space-y-6">
      <div>
        <label htmlFor="password" className="label">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          autoFocus
          aria-invalid={Boolean(state?.error)}
          aria-describedby="login-error"
          className="w-full border-0 border-b border-alabaster/20 bg-transparent py-3 text-base outline-none transition-colors focus:border-champagne aria-[invalid=true]:border-danger"
        />
        {state?.error && <p id="login-error" role="alert" className="mt-2 text-xs text-danger">{state.error}</p>}
      </div>
      <ProgressButton type="submit" size="lg" className="w-full" pending={pending} pendingLabel="Signing in…" expected={1.2}>
        Sign in
      </ProgressButton>
    </form>
  );
}
