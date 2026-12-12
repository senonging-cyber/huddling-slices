"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import type { Item } from "@/lib/items";
import { deleteItem, markBought } from "./actions";

export function ItemList({ items }: { items: Item[] }) {
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  // 누르면 바로 사라진다. 저장에 실패하면 다시 나타난다.
  const [shown, hide] = useOptimistic(items, (current, id: string) =>
    current.filter((item) => item.id !== id),
  );

  function run(action: typeof markBought, id: string) {
    setError(null);
    startTransition(async () => {
      hide(id);
      try {
        const result = await action(id);
        if (result.error) setError(result.error);
      } catch {
        setError("저장하지 못했어요. 인터넷 연결을 확인해 주세요.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-3">
      {error ? (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      ) : null}
      {shown.length === 0 ? (
        <p className="text-sm text-gray-700">
          남은 살 것이 없어요.{" "}
          <Link href="/" className="underline">
            살 것 남기기
          </Link>
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-gray-200">
          {shown.map((item) => (
            <li key={item.id} className="flex items-center gap-2 py-3">
              <span className="min-w-0 flex-1 break-words">{item.name}</span>
              <button
                type="button"
                onClick={() => run(markBought, item.id)}
                aria-label={`${item.name} 샀어요`}
                className="shrink-0 rounded bg-black px-3 py-2 text-sm text-white"
              >
                샀어요
              </button>
              <button
                type="button"
                onClick={() => run(deleteItem, item.id)}
                aria-label={`${item.name} 지우기`}
                className="shrink-0 rounded border border-gray-300 px-3 py-2 text-sm"
              >
                지우기
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
