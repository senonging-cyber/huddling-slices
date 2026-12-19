"use client";

import { useEffect, useRef, useState } from "react";

type Item = { id: number; name: string; bought: boolean };

const SAMPLE: Item[] = [
  { id: 1, name: "바디로션", bought: false },
  { id: 2, name: "휴지", bought: false },
  { id: 3, name: "무향 대용량 주방 세제 리필", bought: false },
  { id: 4, name: "토마토", bought: true },
];

// 영수증 아래쪽의 뜯은 자국. 16px짜리 톱니를 가로로 반복한다.
const TORN_EDGE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='9'%3E%3Cpath fill='white' d='M0 0h16v1L8 9 0 1z'/%3E%3C/svg%3E\")";

export function ReceiptScreen() {
  const [items, setItems] = useState(SAMPLE);
  const [name, setName] = useState("");
  const [added, setAdded] = useState(0);
  const nextId = useRef(5);
  const left = items.filter((item) => !item.bought);
  const bought = items.filter((item) => item.bought);

  useEffect(() => {
    if (added === 0) return;
    const timer = setTimeout(() => setAdded(0), 2000);
    return () => clearTimeout(timer);
  }, [added]);

  function add() {
    const trimmed = name.trim();
    if (!trimmed) return;
    const id = nextId.current++;
    setItems([...items, { id, name: trimmed, bought: false }]);
    setName("");
    setAdded(id);
  }

  function toggle(id: number) {
    setItems(
      items.map((item) =>
        item.id === id ? { ...item, bought: !item.bought } : item,
      ),
    );
  }

  function remove(id: number) {
    setItems(items.filter((item) => item.id !== id));
  }

  return (
    <main className="flex flex-1 flex-col bg-primary">
      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col gap-6 px-5 pt-8">
        <article>
          <div className="rounded-t-lg bg-white px-5 pt-6 pb-3">
            <div className="flex justify-between text-sm text-muted">
              <span>12월 19일 토</span>
              <span>오전 7:40 알림</span>
            </div>
            <h1 className="mt-4 mb-5 text-[32px] leading-tight font-extrabold">
              {left.length > 0 ? (
                <>
                  오는 길에
                  <br />
                  {left.length}개만 사요
                </>
              ) : (
                <>
                  다 챙겼어요
                  <br />
                  집에 가요
                </>
              )}
            </h1>

            <Rows items={left} onToggle={toggle} onRemove={remove} />
            <Rows items={bought} onToggle={toggle} onRemove={remove} />

            <div className="flex justify-between border-t-2 border-dashed border-[#bdbdbd] pt-4 pb-2 font-bold">
              <span>산 것</span>
              <span>
                {bought.length} / {items.length}
              </span>
            </div>
          </div>
          <div
            aria-hidden="true"
            className="-mt-px h-[9px] bg-repeat-x"
            style={{ backgroundImage: TORN_EDGE }}
          />
        </article>

        <div className="sticky bottom-0 mt-auto flex flex-col items-center gap-3 pb-6">
          <p
            role="status"
            className={
              added
                ? "flex min-h-12 items-center rounded-full bg-foreground px-6 font-bold text-white"
                : "sr-only"
            }
          >
            {added ? "남겼어요" : ""}
          </p>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              add();
            }}
            className="flex w-full items-center rounded-full bg-white p-1.5 pl-5 focus-within:outline-2 focus-within:outline-foreground"
          >
            <input
              aria-label="떨어진 것, 살 것"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="떨어진 것 적기"
              autoComplete="off"
              enterKeyHint="done"
              className="min-h-12 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted"
            />
            <button className="min-h-12 shrink-0 rounded-full bg-foreground px-5 font-bold text-white active:bg-muted">
              남기기
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}

function Rows({
  items,
  onToggle,
  onRemove,
}: {
  items: Item[];
  onToggle: (id: number) => void;
  onRemove: (id: number) => void;
}) {
  if (items.length === 0) return null;
  return (
    <ul className="border-t-2 border-dashed border-[#bdbdbd] py-2">
      {items.map(({ id, name, bought }) => (
        <li key={id} className="flex items-center">
          <label className="flex min-h-14 min-w-0 flex-1 cursor-pointer items-center gap-3 py-2">
            <input
              type="checkbox"
              checked={bought}
              onChange={() => onToggle(id)}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className="flex size-7 shrink-0 items-center justify-center rounded-full border-2 border-foreground text-white peer-checked:bg-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-foreground"
            >
              {bought ? <Icon path="m4 10.5 4 4 8-9" /> : null}
            </span>
            <span
              className={`min-w-0 text-xl leading-snug break-words ${
                bought ? "text-muted line-through decoration-2" : "font-bold"
              }`}
            >
              {name}
            </span>
          </label>
          <button
            type="button"
            onClick={() => onRemove(id)}
            aria-label={`${name} 지우기`}
            className="-mr-3 flex size-11 shrink-0 items-center justify-center text-muted active:text-foreground"
          >
            <Icon path="m5 5 10 10M15 5 5 15" />
          </button>
        </li>
      ))}
    </ul>
  );
}

function Icon({ path }: { path: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className="size-4 fill-none stroke-current"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
}
