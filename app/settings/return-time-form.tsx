"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { formatReturnTime, RETURN_TIMES } from "@/lib/return-time";
import { saveReturnTime } from "./actions";

export function ReturnTimeForm({ initialTime }: { initialTime: string }) {
  const router = useRouter();
  const [time, setTime] = useState(initialTime);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function save() {
    setError(null);
    startTransition(async () => {
      const result = await saveReturnTime(time);
      if (result.error) {
        setError(result.error);
        return;
      }
      // "저장했어요"를 잠깐 보여 준 뒤 첫 화면으로 간다.
      setSaved(true);
      await new Promise((resolve) => setTimeout(resolve, 800));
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
      <label htmlFor="return-time" className="text-sm">
        매일 돌아오는 시간
      </label>
      <select
        id="return-time"
        value={time}
        onChange={(event) => setTime(event.target.value)}
        disabled={pending}
        className="w-full rounded border border-gray-300 px-3 py-2 text-base"
      >
        {RETURN_TIMES.map((value) => (
          <option key={value} value={value}>
            {formatReturnTime(value)}
          </option>
        ))}
      </select>
      <button
        disabled={pending}
        className="w-full rounded bg-black px-3 py-2 text-white disabled:opacity-50"
      >
        {saved ? "저장했어요" : pending ? "저장하는 중…" : "저장"}
      </button>
      {error ? (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      ) : null}
    </form>
  );
}
