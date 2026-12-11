"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "./actions";

const initialState: LoginState = { step: "email", email: "", error: "" };

const inputClass =
  "w-full rounded border border-gray-300 px-3 py-2 text-base";
const buttonClass =
  "w-full rounded bg-black px-3 py-2 text-white disabled:opacity-50";

export function LoginForm() {
  const [state, formAction, pending] = useActionState(
    loginAction,
    initialState,
  );

  return (
    <form action={formAction} className="flex flex-col gap-3">
      {state.step === "email" ? (
        <>
          <label htmlFor="email" className="text-sm">
            이메일
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            defaultValue={state.email}
            className={inputClass}
          />
          <button
            name="intent"
            value="send"
            disabled={pending}
            className={buttonClass}
          >
            {pending ? "보내는 중…" : "코드 받기"}
          </button>
        </>
      ) : (
        <>
          <p>메일로 온 6자리 코드를 입력해 주세요</p>
          <p className="text-sm text-gray-500">{state.email}</p>
          <input type="hidden" name="email" value={state.email} />
          <input
            name="token"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={8}
            required
            aria-label="코드"
            className={inputClass}
          />
          <button
            name="intent"
            value="verify"
            disabled={pending}
            className={buttonClass}
          >
            {pending ? "확인 중…" : "로그인"}
          </button>
          <button
            name="intent"
            value="reset"
            formNoValidate
            disabled={pending}
            className="text-sm text-gray-500 underline"
          >
            이메일 다시 입력
          </button>
        </>
      )}

      {state.error ? (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
