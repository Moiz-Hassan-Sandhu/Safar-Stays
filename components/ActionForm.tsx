"use client";

import { useActionState, type ReactNode } from "react";
import type { FormState } from "@/lib/form-state";

interface Props {
  action: (state: FormState, data: FormData) => Promise<FormState>;
  children?: ReactNode;
  submit: string;
  className?: string;
}

export function ActionForm({ action, children, submit, className }: Props) {
  const [state, dispatch, pending] = useActionState(action, {});
  return (
    <form action={dispatch} className={className}>
      {children}
      {state.error && <p role="alert" className="error my-3">{state.error}</p>}
      {state.success && <p role="status" className="my-3">{state.success}</p>}
      <button type="submit" className="primary mt-3" disabled={pending}>
        {pending ? "Working…" : submit}
      </button>
    </form>
  );
}
