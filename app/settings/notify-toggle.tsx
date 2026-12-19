"use client";

import { useOptimistic, useState, useTransition } from "react";
import { setNotifyEnabled } from "./account-actions";

export function NotifyToggle({ enabled }: { enabled: boolean }) {
  const [shown, setShown] = useOptimistic(enabled);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function change(next: boolean) {
    setError(null);
    startTransition(async () => {
      setShown(next);
      try {
        setError((await setNotifyEnabled(next)).error);
      } catch {
        setError("바꾸지 못했어요. 인터넷 연결을 확인해 주세요.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <label className="flex min-h-11 items-center justify-between gap-3">
        <span>매일 귀가 시간에 알림 받기</span>
        <input
          type="checkbox"
          checked={shown}
          disabled={pending}
          onChange={(event) => change(event.target.checked)}
          className="size-6 shrink-0 accent-foreground"
        />
      </label>
      {error ? (
        <p role="alert" className="text-sm font-bold text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
