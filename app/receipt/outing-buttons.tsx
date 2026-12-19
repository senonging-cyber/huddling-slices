"use client";

import { useState, useTransition } from "react";
import { recordOuting } from "../actions";

export function OutingButtons({
  choices,
}: {
  choices: { value: Parameters<typeof recordOuting>[0]; label: string }[];
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex flex-col gap-2">
      {choices.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          disabled={pending}
          onClick={() => {
            setError(null);
            startTransition(async () => {
              try {
                setError((await recordOuting(value)).error);
              } catch {
                setError("기록하지 못했어요. 인터넷 연결을 확인해 주세요.");
              }
            });
          }}
          className="btn-secondary w-full"
        >
          {label}
        </button>
      ))}
      {error ? (
        <p role="alert" className="text-sm font-bold text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
