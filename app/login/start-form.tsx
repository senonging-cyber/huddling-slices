"use client";

import { unstable_rethrow } from "next/navigation";
import { useActionState } from "react";
import { PrimaryButton } from "../receipt/parts";
import { startAsGuest, type StartState } from "./actions";

const initialState: StartState = { error: "" };

async function start(): Promise<StartState> {
  try {
    return await startAsGuest();
  } catch (error) {
    unstable_rethrow(error);
    return { error: "시작하지 못했어요. 인터넷 연결을 확인해 주세요." };
  }
}

export function StartForm() {
  const [state, formAction, pending] = useActionState(
    start,
    initialState,
  );

  return (
    <div className="sticky bottom-0 bg-background">
      <form
        action={formAction}
        className="mx-auto flex w-full max-w-sm flex-col gap-3 px-7 pt-4 pb-9"
      >
        {state.error ? (
          <p role="alert" className="text-sm font-bold text-danger">
            {state.error}
          </p>
        ) : null}
        <PrimaryButton disabled={pending}>
          {pending ? "시작하는 중…" : "게스트로 시작하기"}
        </PrimaryButton>
      </form>
    </div>
  );
}
