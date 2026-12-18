"use client";

import { useActionState } from "react";
import { startAsGuest, type StartState } from "./actions";

const initialState: StartState = { error: "" };

export function StartForm() {
  const [state, formAction, pending] = useActionState(
    startAsGuest,
    initialState,
  );

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <button
        disabled={pending}
        className="btn-primary w-full"
      >
        {pending ? "시작하는 중…" : "게스트로 시작하기"}
      </button>
      {state.error ? (
        <p role="alert" className="text-sm text-danger">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
