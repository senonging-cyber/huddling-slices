"use client";

import { useEffect, useTransition } from "react";
import { NoticeReceipt } from "./receipt/notice-receipt";
import { PrimaryButton } from "./receipt/parts";

// 화면을 통째로 불러오지 못했을 때
export default function ErrorScreen({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <NoticeReceipt
      title={["불러오지", "못했어요"]}
      total={["남겨 둔 것", "그대로"]}
      action={
        <PrimaryButton
          disabled={pending}
          onClick={() => startTransition(() => retry())}
        >
          {pending ? "불러오는 중…" : "다시 불러오기"}
        </PrimaryButton>
      }
    >
      <span role="alert">
        남겨 둔 것은 지워지지 않았어요. 인터넷 연결을 확인하고 다시 불러와
        주세요.
      </span>
    </NoticeReceipt>
  );
}
