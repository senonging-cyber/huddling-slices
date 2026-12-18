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
      <h1 className="title">살 것 {shown.length}개</h1>
      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}
      {shown.length === 0 ? (
        <p>
          남은 살 것이 없어요.{" "}
          <Link href="/" className="btn-text">
            살 것 남기기
          </Link>
        </p>
      ) : (
        <ul className="flex flex-col divide-y-2 divide-foreground">
          {shown.map((item) => (
            <li key={item.id} className="flex items-center gap-2 py-3">
              <span className="min-w-0 flex-1 text-xl font-bold break-words">{item.name}</span>
              <button
                type="button"
                onClick={() => run(markBought, item.id)}
                aria-label={`${item.name} 샀어요`}
                className="btn-row shrink-0"
              >
                샀어요
              </button>
              <button
                type="button"
                onClick={() => run(deleteItem, item.id)}
                aria-label={`${item.name} 지우기`}
                className="btn-text shrink-0 px-2 text-sm"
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
