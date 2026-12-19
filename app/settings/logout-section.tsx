"use client";

import { useState, useTransition } from "react";
import { logOut } from "./account-actions";

export function LogoutSection() {
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function confirm() {
    setError(null);
    startTransition(async () => {
      try {
        const registration =
          "serviceWorker" in navigator
            ? await navigator.serviceWorker.getRegistration("/")
            : undefined;
        const subscription =
          (await registration?.pushManager?.getSubscription()) ?? null;
        const result = await logOut(subscription?.endpoint ?? null);
        if (result.error) {
          setError(result.error);
          return;
        }
        await subscription?.unsubscribe().catch(() => false);
        // 화면에 남은 예전 게스트의 내용까지 지우려고 새로 연다.
        window.location.replace("/login");
      } catch {
        setError("로그아웃하지 못했어요. 다시 눌러 주세요.");
      }
    });
  }

  return (
    <section className="flex flex-col gap-3 border-t-4 border-dotted border-foreground pt-6">
      {asking ? (
        <>
          <p>
            로그아웃하면 지금 목록과 설정을 다시 찾을 수 없어요. 정말 할까요?
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setAsking(false)}
              disabled={pending}
              className="btn-secondary flex-1"
            >
              취소
            </button>
            <button
              type="button"
              onClick={confirm}
              disabled={pending}
              className="btn-danger flex-1"
            >
              {pending ? "하는 중…" : "로그아웃할게요"}
            </button>
          </div>
        </>
      ) : (
        <button
          type="button"
          onClick={() => setAsking(true)}
          className="btn-text self-start"
        >
          로그아웃
        </button>
      )}
      {error ? (
        <p role="alert" className="text-sm font-bold text-danger">
          {error}
        </p>
      ) : null}
    </section>
  );
}
