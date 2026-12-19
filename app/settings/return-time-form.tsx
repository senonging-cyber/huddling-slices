"use client";

import { unstable_rethrow, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { formatReturnTime, RETURN_TIMES } from "@/lib/return-time";
import { PrimaryButton } from "../receipt/parts";
import { saveReturnTime, type SaveResult } from "./actions";

export function ReturnTimeForm({
  initialTime,
  isFirst,
}: {
  initialTime: string;
  isFirst: boolean;
}) {
  const router = useRouter();
  const [time, setTime] = useState(initialTime);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function save() {
    setError(null);
    startTransition(async () => {
      let result: SaveResult;
      try {
        result = await saveReturnTime(time);
      } catch (error) {
        unstable_rethrow(error);
        setError("저장하지 못했어요. 인터넷 연결을 확인해 주세요.");
        return;
      }
      if (result.error) {
        setError(result.error);
        return;
      }
      // "저장했어요"를 잠깐 보여 준 뒤 첫 화면으로 간다.
      setSaved(true);
      await new Promise((resolve) => setTimeout(resolve, 800));
      // 처음이면 첫 화면이 "설정으로 보내기"를 기억하고 있어서 새로 연다.
      if (isFirst) {
        window.location.replace("/");
        return;
      }
      // 화면이 넘어갈 때 버튼 글자도 함께 되돌린다.
      startTransition(() => {
        setSaved(false);
        router.push("/");
      });
    });
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
      className="flex flex-col gap-3"
    >
      <label htmlFor="return-time" className="text-lg font-extrabold">
        매일 돌아오는 시간
      </label>
      <select
        id="return-time"
        value={time}
        onChange={(event) => setTime(event.target.value)}
        disabled={pending}
        className="field"
      >
        {RETURN_TIMES.map((value) => (
          <option key={value} value={value}>
            {formatReturnTime(value)}
          </option>
        ))}
      </select>
      <PrimaryButton disabled={pending}>
        {saved ? "저장했어요" : pending ? "저장하는 중…" : "저장"}
      </PrimaryButton>
      {error ? (
        <p role="alert" className="text-sm font-bold text-danger">
          {error}
        </p>
      ) : null}
    </form>
  );
}
