"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useLayoutEffect,
  useOptimistic,
  useRef,
  useState,
  useTransition,
} from "react";
import { checkItemName } from "@/lib/item-name";
import type { Item } from "@/lib/items";
import { formatDay, todayInKorea } from "@/lib/today";
import { addItem, deleteItem, setBought } from "../actions";
import { EdgeRunner } from "./edge-runner";
import {
  BlankRows,
  CHUBBY,
  Icon,
  PAPER_SHADOW,
  PrimaryButton,
  steps,
  Teeth,
} from "./parts";
import { playStamp, playTear, unlockSound } from "./sounds";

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

type Change = { id: string; to: "bought" | "left" | "removed" };

function applyChange(items: Item[], { id, to }: Change): Item[] {
  if (to === "removed") return items.filter((item) => item.id !== id);
  return items.map((item) =>
    item.id === id ? { ...item, bought: to === "bought" } : item,
  );
}

// saved: 저장돼 있는 살 것, children: 영수증 아래에 붙는 내용(오늘 외출)
export function ReceiptScreen({
  saved,
  today,
  alarm,
  children,
}: {
  saved: Item[];
  today: string;
  alarm: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  // 누르면 바로 바뀐다. 저장에 실패하면 원래대로 돌아온다.
  const [items, change] = useOptimistic(saved, applyChange);
  const [, startChange] = useTransition();
  const [adding, startAdding] = useTransition();
  const [name, setName] = useState("");
  const [toast, setToast] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const paperRef = useRef<HTMLElement>(null);
  const rowTops = useRef(new Map<string, number>());

  const leftCount = items.filter((item) => !item.bought).length;
  const boughtCount = items.length - leftCount;
  const isEmpty = items.length === 0;
  const allBought = !isEmpty && leftCount === 0;

  // 줄이 놓인 자리. 체크한 뒤 잠깐 기다렸다가 따라간다.
  const boughtIds = items
    .filter((item) => item.bought)
    .map((item) => item.id)
    .join();
  const [settledIds, setSettledIds] = useState(boughtIds);
  const isSettled = (item: Item) => settledIds.split(",").includes(item.id);

  // 다 사면 도장이 찍히고(stamped), 이어서 영수증 아래쪽이 뜯긴다(torn).
  // 이미 다 산 채로 열었으면 되풀이하지 않고 뜯긴 모습부터 보여 준다(reopened).
  const [endingStep, setEnding] = useState<
    "none" | "stamped" | "torn" | "reopened"
  >(allBought ? "reopened" : "none");
  const ending = allBought ? endingStep : "none";
  const isTorn = ending === "torn" || ending === "reopened";
  const celebrated = useRef(allBought);
  const stampRef = useRef<HTMLDivElement>(null);
  const stubRef = useRef<HTMLDivElement>(null);

  // 이름이 잘못됐을 때만 칸을 빨갛게 한다. 고쳐 쓰면 바로 돌아온다.
  const invalid = error !== null && checkItemName(name).error !== null;

  // 화면이 열리면 바로 칠 수 있게 커서를 둔다.
  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  // 어제 열어 둔 앱으로 돌아오면 오늘 것으로 바꾼다.
  useEffect(() => {
    const onReturn = () => {
      if (!document.hidden && todayInKorea() !== today) router.refresh();
    };
    document.addEventListener("visibilitychange", onReturn);
    return () => document.removeEventListener("visibilitychange", onReturn);
  }, [router, today]);

  // 마지막 줄이 아래로 다 내려간 뒤에 시작한다.
  useEffect(() => {
    if (!allBought) {
      celebrated.current = false;
      return;
    }
    if (celebrated.current) return;
    celebrated.current = true;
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

  const shownEnding = useRef(ending);
  useLayoutEffect(() => {
    if (shownEnding.current === ending) return;
    shownEnding.current = ending;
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
    if (boughtIds === settledIds) return;
    const timer = setTimeout(() => setSettledIds(boughtIds), 500);
    return () => clearTimeout(timer);
  }, [boughtIds, settledIds]);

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
  }, [items, settledIds]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(false), 2000);
    return () => clearTimeout(timer);
  }, [toast]);

  function add() {
    if (adding) return;
    setToast(false);
    const checked = checkItemName(name);
    setError(checked.error);
    if (checked.error !== null) {
      inputRef.current?.focus();
      return;
    }
    startAdding(async () => {
      try {
        const result = await addItem(checked.name);
        if (result.error) {
          setError(result.error);
          return;
        }
        // 새 줄이 나타날 때 같이 비운다.
        startAdding(() => {
          // 저장하는 동안 새로 친 글자가 있으면 지우지 않는다.
          setName((current) => (current === name ? "" : current));
          setToast(true);
          setEnding("none");
        });
        inputRef.current?.focus();
      } catch {
        setError("남기지 못했어요. 인터넷 연결을 확인해 주세요.");
      }
    });
  }

  function update(
    to: Change["to"],
    id: string,
    action: () => Promise<{ error: string | null }>,
  ) {
    unlockSound();
    setError(null);
    setEnding("none");
    startChange(async () => {
      change({ id, to });
      try {
        const result = await action();
        if (result.error) setError(result.error);
      } catch {
        setError(
          `${to === "removed" ? "지우지" : "체크하지"} 못했어요. 인터넷 연결을 확인해 주세요.`,
        );
      }
    });
  }

  const rows = (settled: boolean) => (
    <Rows
      items={items.filter((item) => isSettled(item) === settled)}
      onToggle={({ id, bought }) =>
        update(bought ? "left" : "bought", id, () => setBought(id, !bought))
      }
      onRemove={({ id }) => update("removed", id, () => deleteItem(id))}
    />
  );

  return (
    <main className="flex flex-1 flex-col overflow-clip bg-background">
      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col gap-8 px-7 pt-9 pb-10">
        <article
          ref={paperRef}
          className="relative"
          style={{ filter: PAPER_SHADOW }}
        >
          <div className="relative rounded-t-[6px] bg-white px-6 pt-6 pb-6">
            <div className="flex justify-between text-sm font-bold">
              <span>{formatDay(today)}</span>
              <Link
                href="/settings"
                aria-label={`${alarm}, 설정 열기`}
                className="-mx-2 -my-3 px-2 py-3 underline underline-offset-4 active:text-muted"
              >
                {alarm}
              </Link>
            </div>
            <h1
              style={CHUBBY}
              className={`mt-4 leading-[1.12] font-extrabold tracking-[-0.04em] ${!allBought ? "text-[min(50px,18.7vw-20px)] whitespace-nowrap" : "text-[46px]"}`}
            >
              {!allBought ? (
                <>올 때 {leftCount}개만!</>
              ) : (
                <>
                  다 챙겼어요
                  <br />
                  집에 가요
                </>
              )}
            </h1>
            {isEmpty ? (
              <p className="mt-4">
                떨어진 걸 보면 아래에 한 줄 남기세요. 집에 올 때 알려 드려요.
              </p>
            ) : null}

            {/* 목록이 떨어진 뒤 프린터에서 나오듯 한 칸씩 내려온다. */}
            {isTorn ? (
              <div
                className={`grid grid-rows-[1fr] ${ending === "torn" ? "transition-[grid-template-rows] delay-1000 duration-500 ease-[steps(9)] motion-reduce:transition-none starting:grid-rows-[0fr]" : ""}`}
              >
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

            {isTorn ? (
              <Teeth className="absolute top-full left-0 -mt-px w-full" />
            ) : null}
          </div>

          {/* 제목 밑의 목록. 다 사면 도장이 찍힌 채 통째로 뜯겨 나간다. */}
          <div
            ref={stubRef}
            className={`-mt-px origin-top-right ${isTorn ? "invisible absolute inset-x-0 top-full" : "relative"}`}
          >
            <div className="bg-white px-6 pb-2">
              {isEmpty ? <BlankRows typed={name.trim()} /> : null}
              {rows(false)}
              {rows(true)}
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
        {children}
      </div>

      <EdgeRunner progress={isEmpty ? 0 : boughtCount / items.length} />

      {/* 아래에 붙은 판: 입력칸과 꽉 찬 버튼 */}
      <div className="sticky bottom-0 bg-background">
        <p
          role="status"
          style={toast ? { boxShadow: PILL_DEPTH } : undefined}
          className={
            toast
              ? "absolute bottom-full left-1/2 mb-5 flex min-h-12 -translate-x-1/2 -rotate-3 items-center rounded-full border-3 border-foreground bg-white px-6 text-lg font-extrabold"
              : "sr-only"
          }
        >
          {toast ? "남겼어요" : ""}
        </p>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            add();
          }}
          className="mx-auto flex w-full max-w-sm flex-col gap-3 px-7 pt-4 pb-9"
        >
          <input
            ref={inputRef}
            aria-label="떨어진 것, 살 것"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="떨어진 것 적기"
            autoComplete="off"
            enterKeyHint="done"
            aria-invalid={invalid}
            aria-describedby={error ? "receipt-error" : undefined}
            className="field"
          />
          {error ? (
            <p
              id="receipt-error"
              role="alert"
              className="text-sm font-bold text-danger"
            >
              {error}
            </p>
          ) : null}
          <PrimaryButton disabled={adding}>
            {adding ? (
              "남기는 중…"
            ) : name.trim() ? (
              <>
                <span className="max-w-[9em] truncate">{name.trim()}</span>
                <span className="ml-1.5 shrink-0">남기기</span>
              </>
            ) : (
              "남기기"
            )}
          </PrimaryButton>
        </form>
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
  onToggle: (item: Item) => void;
  onRemove: (item: Item) => void;
}) {
  if (items.length === 0) return null;
  return (
    <ul className="border-t-4 border-dotted border-foreground py-2">
      {items.map((item) => (
        <li key={item.id} data-row={item.id} className="flex items-center">
          <label className="flex min-h-14 min-w-0 flex-1 cursor-pointer items-center gap-3 py-2">
            <input
              type="checkbox"
              checked={item.bought}
              onChange={() => onToggle(item)}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-full border-3 border-foreground transition-transform duration-100 select-none peer-checked:bg-foreground peer-checked:text-primary peer-active:scale-90 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-foreground"
            >
              {item.bought ? <Icon path="m4 10.5 4 4 8-9" /> : null}
            </span>
            <span
              className={`min-w-0 text-xl leading-snug break-words ${
                item.bought
                  ? "font-bold text-muted line-through decoration-3"
                  : "font-extrabold"
              }`}
            >
              {item.name}
            </span>
          </label>
          <button
            type="button"
            onClick={() => onRemove(item)}
            aria-label={`${item.name} 지우기`}
            className="-mr-3 flex size-11 shrink-0 items-center justify-center text-muted transition-transform duration-100 active:scale-90 active:text-foreground"
          >
            <Icon path="m4 4 12 12M16 4 4 16" width={1.8} />
          </button>
        </li>
      ))}
    </ul>
  );
}
