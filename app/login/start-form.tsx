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
        className="w-full rounded bg-black px-3 py-2 text-white disabled:opacity-50"
      >
        {pending ? "시작하는 중…" : "게스트로 시작하기"}
      </button>
      {state.error ? (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
