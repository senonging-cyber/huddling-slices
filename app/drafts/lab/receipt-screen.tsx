"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { EdgeRunner } from "./edge-runner";
import {
  BUTTON_DEPTH,
  CHUBBY,
  Icon,
  PAPER_SHADOW,
  steps,
  Teeth,
} from "../parts";
import { Cat } from "../cat";
import { playStamp, playTear, unlockSound } from "./sounds";

// settled: 줄이 놓인 자리. 체크한 뒤 잠깐 기다렸다가 bought를 따라간다.
type Item = { id: number; name: string; bought: boolean; settled: boolean };

const SAMPLE: Item[] = [
  { id: 1, name: "바디로션", bought: false, settled: false },
  { id: 2, name: "휴지", bought: false, settled: false },
  { id: 3, name: "무향 대용량 주방 세제 리필", bought: false, settled: false },
  { id: 4, name: "토마토", bought: true, settled: true },
];

const PILL_DEPTH = steps(6)
  .map((n) => `${n}px ${n}px 0 var(--color-foreground)`)
  .join(",");
// 마무리 영수증의 바코드. [막대 시작, 막대 너비]
const BARS = [
  3, 1, 2, 4, 1, 3, 1, 1, 2, 3, 1, 4, 2, 1, 3, 1, 2, 2, 4, 1, 1, 3, 2, 1,
].map(
  (width, i, all) =>
    [all.slice(0, i).reduce((sum, w) => sum + w + 2, 0), width] as const,
);
const BARCODE_WIDTH = BARS[BARS.length - 1][0] + BARS[BARS.length - 1][1];

// empty: 살 것이 하나도 없을 때의 시안. 넣으면 빈 목록에서 시작한다.
//   lines = 빈 줄이 그어진 영수증, question = 영수증 없이 질문만
export function ReceiptScreen({ empty }: { empty?: "lines" | "question" }) {
  const [items, setItems] = useState(empty ? [] : SAMPLE);
  const [name, setName] = useState("");
  const [added, setAdded] = useState(0);
  const nextId = useRef(5);
  const inputRef = useRef<HTMLInputElement>(null);
  const paperRef = useRef<HTMLElement>(null);
  const rowTops = useRef(new Map<string, number>());
  const leftCount = items.filter((item) => !item.bought).length;
  const boughtCount = items.length - leftCount;
  const emptyView = items.length === 0 ? empty : undefined;
  const allBought = items.length > 0 && leftCount === 0;
  // 다 사면 도장이 찍히고(stamped), 이어서 영수증 아래쪽이 뜯긴다(torn).
  const [ending, setEnding] = useState<"none" | "stamped" | "torn">("none");
  const stampRef = useRef<HTMLDivElement>(null);
  const stubRef = useRef<HTMLDivElement>(null);

  // 마지막 줄이 아래로 다 내려간 뒤에 시작한다.
  useEffect(() => {
    if (!allBought) return;
    const stamp = setTimeout(() => {
      setEnding("stamped");
      playStamp();
    }, 850);
    const tear = setTimeout(() => {
      setEnding("torn");
      playTear();
    }, 1650);
    return () => {
      clearTimeout(stamp);
      clearTimeout(tear);
    };
  }, [allBought]);

  useLayoutEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (ending === "stamped") {
      stampRef.current?.animate(
        [
          { transform: "scale(2.4) rotate(20deg)", opacity: 0 },
          { transform: "scale(0.92) rotate(-2deg)", opacity: 1, offset: 0.6 },
          { transform: "none", opacity: 1 },
        ],
        { duration: 220, easing: "ease-in" },
      );
      paperRef.current?.animate(
        [
          { transform: "none" },
          { transform: "translateY(6px) rotate(-0.6deg)" },
          { transform: "none" },
        ],
        { duration: 180, delay: 120, easing: "ease-out" },
      );
    }
    if (ending === "torn") {
      // 왼쪽부터 벌어지다가 툭 떨어진다.
      stubRef.current?.animate(
        [
          { visibility: "visible", transform: "none", easing: "ease-in" },
          {
            visibility: "visible",
            transform: "translateY(6px) rotate(-5deg)",
            offset: 0.45,
            easing: "ease-in",
          },
          {
            visibility: "visible",
            transform: "translateY(900px) rotate(12deg)",
          },
        ],
        { duration: 1050 },
      );
    }
  }, [ending]);

  // 체크 표시를 먼저 보여 주고, 손이 멈추면 한꺼번에 자리를 옮긴다.
  useEffect(() => {
    if (items.every((item) => item.bought === item.settled)) return;
    const timer = setTimeout(
      () =>
        setItems((now) =>
          now.map((item) => ({ ...item, settled: item.bought })),
        ),
      500,
    );
    return () => clearTimeout(timer);
  }, [items]);

  // 자리가 바뀐 줄은 원래 자리에서 새 자리로 미끄러진다.
  useLayoutEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tops = new Map<string, number>();
    paperRef.current
      ?.querySelectorAll<HTMLElement>("[data-row]")
      .forEach((row) => {
        const id = row.dataset.row ?? "";
        const before = rowTops.current.get(id);
        tops.set(id, row.offsetTop);
        if (still || before === undefined || before === row.offsetTop) return;
        row.animate(
          [
            { transform: `translateY(${before - row.offsetTop}px)` },
            { transform: "none" },
          ],
          { duration: 280, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
        );
      });
    rowTops.current = tops;
  }, [items]);

  useEffect(() => {
    if (added === 0) return;
    const timer = setTimeout(() => setAdded(0), 2000);
    return () => clearTimeout(timer);
  }, [added]);

  function add() {
    const trimmed = name.trim();
    if (!trimmed) {
      inputRef.current?.focus();
      return;
    }
    const id = nextId.current++;
    setItems([...items, { id, name: trimmed, bought: false, settled: false }]);
    setName("");
    setAdded(id);
    setEnding("none");
  }

  function toggle(id: number) {
    unlockSound();
    setEnding("none");
    setItems(
      items.map((item) =>
        item.id === id ? { ...item, bought: !item.bought } : item,
      ),
    );
  }

  function remove(id: number) {
    unlockSound();
    setEnding("none");
    setItems(items.filter((item) => item.id !== id));
  }

  return (
    <main className="flex flex-1 flex-col overflow-clip bg-background">
      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col gap-8 px-7 pt-9 pb-10">
        {emptyView === "question" ? <Question /> : null}
        <div className="relative" hidden={emptyView === "question"}>
          <article
            ref={paperRef}
            className={`relative ${empty === "question" ? "transition-[translate] duration-700 ease-[steps(14)] motion-reduce:transition-none starting:-translate-y-[120%]" : ""}`}
            style={{ filter: PAPER_SHADOW }}
          >
            <div className="relative rounded-t-[6px] bg-white px-6 pt-6 pb-6">
              <div className="flex justify-between text-sm font-bold">
                <span>12월 19일 토</span>
                <span>오전 7:40 알림</span>
              </div>
              <h1
                style={CHUBBY}
                className={`mt-4 leading-[1.12] font-extrabold tracking-[-0.04em] ${leftCount > 0 || emptyView ? "text-[min(50px,18.7vw-20px)] whitespace-nowrap" : "text-[46px]"}`}
              >
                {leftCount > 0 || emptyView ? (
                  <>올 때 {leftCount}개만!</>
                ) : (
                  <>
                    다 챙겼어요
                    <br />
                    집에 가요
                  </>
                )}
              </h1>
              {emptyView === "lines" ? (
                <p className="mt-4">
                  떨어진 걸 보면 아래에 한 줄 남기세요. 집에 올 때 알려 드려요.
                </p>
              ) : null}

              {/* 목록이 떨어진 뒤 프린터에서 나오듯 한 칸씩 내려온다. */}
              {ending === "torn" ? (
                <div className="grid grid-rows-[1fr] transition-[grid-template-rows] delay-1000 duration-500 ease-[steps(9)] motion-reduce:transition-none starting:grid-rows-[0fr]">
                  <div className="min-h-0 overflow-hidden">
                    <div className="mt-6 flex items-center justify-between border-t-4 border-dotted border-foreground pt-3">
                      <span className="text-lg font-extrabold">
                        산 것 {boughtCount}개
                      </span>
                      <button
                        type="button"
                        onClick={() => setEnding("none")}
                        className="btn-text font-bold"
                      >
                        다시 보기
                      </button>
                    </div>
                    <svg
                      aria-hidden="true"
                      viewBox={`0 0 ${BARCODE_WIDTH} 10`}
                      preserveAspectRatio="none"
                      className="mt-3 h-14 w-full fill-foreground"
                    >
                      {BARS.map(([x, width]) => (
                        <rect key={x} x={x} width={width} height="10" />
                      ))}
                    </svg>
                  </div>
                </div>
              ) : null}

              {ending === "torn" ? (
                <Teeth className="absolute top-full left-0 -mt-px w-full" />
              ) : null}
            </div>

            {/* 제목 밑의 목록. 다 사면 도장이 찍힌 채 통째로 뜯겨 나간다. */}
            <div
              ref={stubRef}
              className={`-mt-px origin-top-right ${ending === "torn" ? "invisible absolute inset-x-0 top-full" : "relative"}`}
            >
              <div className="bg-white px-6 pb-2">
                {emptyView === "lines" ? (
                  <BlankRows typed={name.trim()} />
                ) : null}
                <Rows
                  items={items.filter((item) => !item.settled)}
                  onToggle={toggle}
                  onRemove={remove}
                />
                <Rows
                  items={items.filter((item) => item.settled)}
                  onToggle={toggle}
                  onRemove={remove}
                />
                <div className="flex justify-between border-t-4 border-dotted border-foreground pt-4 pb-2 text-lg font-extrabold">
                  <span>산 것</span>
                  <span>
                    {boughtCount} / {items.length}
                  </span>
                </div>
              </div>
              <Teeth className="-mt-px w-full" />
              {ending !== "none" ? (
                <div
                  ref={stampRef}
                  className="pointer-events-none absolute right-5 bottom-24 flex size-32 -rotate-12 items-center justify-center rounded-full border-4 border-foreground bg-primary p-1.5"
                >
                  <span className="flex size-full items-center justify-center rounded-full border-3 border-dotted border-foreground text-center text-2xl leading-[1.1] font-extrabold">
                    다
                    <br />
                    샀어요
                  </span>
                </div>
              ) : null}
            </div>
          </article>
        </div>
      </div>

      {emptyView === "question" ? null : (
        <EdgeRunner
          progress={items.length === 0 ? 0 : boughtCount / items.length}
        />
      )}

      {/* 아래에 붙은 판: 입력칸과 꽉 찬 버튼 */}
      <div className="sticky bottom-0 bg-background">
        <p
          role="status"
          style={added ? { boxShadow: PILL_DEPTH } : undefined}
          className={
            added
              ? "absolute bottom-full left-1/2 mb-5 flex min-h-12 -translate-x-1/2 -rotate-3 items-center rounded-full border-3 border-foreground bg-white px-6 text-lg font-extrabold"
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
          className="mx-auto flex w-full max-w-sm flex-col gap-3 px-7 pt-4 pb-9"
        >
          {emptyView === "question" ? (
            <div
              aria-hidden="true"
              className="-mb-3 h-8 w-[44.8px] self-end -translate-x-5"
            >
              <Cat />
            </div>
          ) : null}
          <input
            ref={inputRef}
            aria-label="떨어진 것, 살 것"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="떨어진 것 적기"
            autoComplete="off"
            enterKeyHint="done"
            className="min-h-13 w-full rounded-full bg-[#ebebeb] px-5 text-base outline-none placeholder:text-muted focus:outline-3 focus:-outline-offset-3 focus:outline-foreground"
          />
          {/* 버튼 자리는 그대로 있고 윗면만 움직인다. 내려갈 때는 바로, 올라올 때는 천천히. */}
          <button className="group mr-[2px] touch-manipulation rounded-full select-none focus-visible:outline-3 focus-visible:outline-offset-8 focus-visible:outline-foreground">
            <span
              style={{ boxShadow: BUTTON_DEPTH }}
              className="flex min-h-14 items-center justify-center rounded-full border-3 border-foreground bg-primary px-5 text-lg font-extrabold transition-[translate,box-shadow] duration-200 ease-out [--depth:1px] group-active:translate-x-[2px] group-active:translate-y-[6px] group-active:duration-0 group-active:[--depth:0px]"
            >
              {name.trim() ? (
                <>
                  <span className="max-w-[9em] truncate">{name.trim()}</span>
                  <span className="ml-1.5 shrink-0">남기기</span>
                </>
              ) : (
                "남기기"
              )}
            </span>
          </button>
        </form>
      </div>
    </main>
  );
}

// 시안 A: 적는 글자가 첫 빈 줄에 바로 나타난다.
function BlankRows({ typed }: { typed: string }) {
  return (
    <div
      aria-hidden="true"
      className="border-t-4 border-dotted border-foreground py-2"
    >
      {[typed, "", ""].map((text, i) => (
        <div key={i} className="flex min-h-14 items-center gap-3 py-2">
          <span
            className={`size-8 shrink-0 rounded-full border-3 ${text ? "border-foreground" : "border-[#ebebeb]"}`}
          />
          {text ? (
            <span className="min-w-0 text-xl leading-snug font-extrabold break-words">
              {text}
            </span>
          ) : (
            <span className="h-[3px] flex-1 rounded-full bg-[#ebebeb]" />
          )}
        </div>
      ))}
    </div>
  );
}

// 시안 B: 영수증이 나오기 전, 입력칸 바로 위에서 묻는다.
function Question() {
  return (
    <div className="flex flex-1 flex-col justify-between">
      <div className="flex justify-between text-sm font-bold">
        <span>12월 19일 토</span>
        <span>오전 7:40 알림</span>
      </div>
      <div>
        <h1
          style={CHUBBY}
          className="text-[46px] leading-[1.12] font-extrabold tracking-[-0.04em]"
        >
          집에 뭐
          <br />
          떨어졌어요?
        </h1>
        <p className="mt-4">한 줄만 남기세요. 집에 올 때 알려 드려요.</p>
      </div>
    </div>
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
    <ul className="border-t-4 border-dotted border-foreground py-2">
      {items.map(({ id, name, bought }) => (
        <li key={id} data-row={id} className="flex items-center">
          <label className="flex min-h-14 min-w-0 flex-1 cursor-pointer items-center gap-3 py-2">
            <input
              type="checkbox"
              checked={bought}
              onChange={() => onToggle(id)}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-full border-3 border-foreground transition-transform duration-100 select-none peer-checked:bg-foreground peer-checked:text-primary peer-active:scale-90 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-foreground"
            >
              {bought ? <Icon path="m4 10.5 4 4 8-9" /> : null}
            </span>
            <span
              className={`min-w-0 text-xl leading-snug break-words ${
                bought
                  ? "font-bold text-muted line-through decoration-3"
                  : "font-extrabold"
              }`}
            >
              {name}
            </span>
          </label>
          <button
            type="button"
            onClick={() => onRemove(id)}
            aria-label={`${name} 지우기`}
            className="-mr-3 flex size-11 shrink-0 items-center justify-center text-muted transition-transform duration-100 active:scale-90 active:text-foreground"
          >
            <Icon path="m4 4 12 12M16 4 4 16" width={1.8} />
          </button>
        </li>
      ))}
    </ul>
  );
}
