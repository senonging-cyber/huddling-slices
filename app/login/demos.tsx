"use client";

import Image from "next/image";
import { type RefObject, useEffect, useRef, useState } from "react";
import {
  BlankRows,
  BUTTON_DEPTH,
  CHUBBY,
  Icon,
  PAPER_SHADOW,
  PRIMARY_FACE,
  Teeth,
} from "../receipt/parts";

// 랜딩의 아이폰 그림. 실제 화면(app/receipt/receipt-screen.tsx)과 같은 모양을
// 작게 줄여서, 누르기 → 화면 바뀜 → 결과 순서로 되풀이한다.

const FADE = "transition-all duration-300 motion-reduce:transition-none";

// times: 장면마다 머무는 시간(ms). 합치면 한 바퀴 4~6초.
// still: 움직임 줄이기를 켠 사람에게 보여 줄 장면 하나.
function useScenes(
  ref: RefObject<HTMLElement | null>,
  times: readonly number[],
  still: number,
) {
  const [scene, setScene] = useState(0);

  useEffect(() => {
    if (!ref.current) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let timer: ReturnType<typeof setTimeout> | undefined;
    let visible = false;

    const play = (at: number) => {
      setScene(at);
      timer = setTimeout(() => play((at + 1) % times.length), times[at]);
    };
    const update = () => {
      clearTimeout(timer);
      if (reduced.matches) setScene(still);
      else if (visible) play(0);
    };

    // 화면에 보일 때만 움직인다.
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        update();
      },
      { threshold: 0.5 },
    );
    observer.observe(ref.current);
    reduced.addEventListener("change", update);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      reduced.removeEventListener("change", update);
    };
  }, [ref, times, still]);

  return scene;
}

// 아이폰 테두리. 아래 3분의 1은 잘라서 위쪽 3분의 2만 보인다.
// 안쪽은 375×812 화면을 0.7배로 줄였다.
function Phone({
  ref,
  clock,
  children,
}: {
  ref: RefObject<HTMLDivElement | null>;
  clock: string;
  children: React.ReactNode;
}) {
  return (
    <div
      ref={ref}
      inert
      aria-hidden="true"
      className="mx-auto h-[392px] w-[284px] overflow-hidden rounded-t-[48px] border-[10px] border-b-0 border-foreground bg-background select-none"
    >
      <div className="relative h-[812px] w-[375px] origin-top-left scale-[0.704]">
        <div className="absolute inset-x-0 top-0 z-20 flex h-12 items-center pl-10 text-base font-extrabold">
          {clock}
          <span className="absolute top-3 left-1/2 h-7 w-24 -translate-x-1/2 rounded-full bg-foreground" />
        </div>
        {children}
      </div>
    </div>
  );
}

// 누르는 손가락 자리
function Tap({ on, className = "" }: { on: boolean; className?: string }) {
  return (
    <span
      className={`absolute z-30 size-12 rounded-full border-3 border-white bg-foreground/45 ${FADE} ${on ? "scale-100 opacity-100" : "scale-150 opacity-0"} ${className}`}
    />
  );
}

type Row = { name: string; bought?: boolean; tapped?: boolean };

// 실제 영수증과 똑같이 생긴 그림
export function MiniReceipt({
  className = "px-7 pt-16",
  rows,
  stamped = false,
}: {
  className?: string;
  rows: Row[];
  stamped?: boolean;
}) {
  const bought = rows.filter((row) => row.bought).length;
  return (
    <div className={className}>
      <div className="relative" style={{ filter: PAPER_SHADOW }}>
        <div className="rounded-t-[6px] bg-white px-6 pt-6 pb-2">
          <div className="flex justify-between text-sm font-bold">
            <span>12월 20일 일</span>
            <span className="underline underline-offset-4">오후 7:00 알림</span>
          </div>
          <p
            style={CHUBBY}
            className="mt-4 mb-6 text-[50px] leading-[1.12] font-extrabold tracking-[-0.04em] whitespace-nowrap"
          >
            올 때 {rows.length - bought}개만!
          </p>
          {rows.length === 0 ? (
            <BlankRows />
          ) : (
            <div className="border-t-4 border-dotted border-foreground py-2">
              {rows.map((row) => (
                <div
                  key={row.name}
                  className="relative flex min-h-14 items-center gap-3"
                >
                  <span
                    className={`flex size-8 shrink-0 items-center justify-center rounded-full border-3 border-foreground ${row.bought ? "bg-foreground text-primary" : ""}`}
                  >
                    {row.bought ? <Icon path="m4 10.5 4 4 8-9" /> : null}
                  </span>
                  <span
                    className={`text-xl ${row.bought ? "font-bold text-muted line-through decoration-3" : "font-extrabold"}`}
                  >
                    {row.name}
                  </span>
                  <Tap on={Boolean(row.tapped)} className="top-1 -left-2" />
                </div>
              ))}
            </div>
          )}
          <p className="flex justify-between border-t-4 border-dotted border-foreground pt-4 pb-2 text-lg font-extrabold">
            <span>산 것</span>
            <span>
              {bought} / {rows.length}
            </span>
          </p>
        </div>
        <Teeth className="-mt-px w-full" />
        <div
          className={`absolute right-5 bottom-24 flex size-32 -rotate-12 items-center justify-center rounded-full border-4 border-foreground bg-primary p-1.5 ${FADE} ${stamped ? "scale-100 opacity-100" : "scale-[2] opacity-0"}`}
        >
          <span className="flex size-full items-center justify-center rounded-full border-3 border-dotted border-foreground text-center text-2xl leading-[1.1] font-extrabold">
            다
            <br />
            샀어요
          </span>
        </div>
      </div>
    </div>
  );
}

// 0 빈칸, 1~2 치약을 친다, 3 누른다, 4 한 줄 생기고 "남겼어요"
const SAVE_TIMES = [900, 350, 800, 350, 2400];

export function SaveDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const scene = useScenes(ref, SAVE_TIMES, 4);
  const typed = ["", "치", "치약", "치약", ""][scene];
  const saved = scene === 4;
  const pressed = scene === 3;

  return (
    <Phone ref={ref} clock="8:10">
      <MiniReceipt
        rows={saved ? [{ name: "바디로션" }, { name: "치약" }] : [{ name: "바디로션" }]}
      />
      {/* 자판이 올라와 입력칸이 화면 가운데에 있는 모습 */}
      <div className="absolute inset-x-0 top-[386px] z-10 h-full bg-background px-7 pt-4">
        <span
          style={{
            boxShadow:
              "1px 1px 0 var(--color-foreground), 3px 3px 0 var(--color-foreground), 6px 6px 0 var(--color-foreground)",
          }}
          className={`absolute bottom-full left-1/2 mb-5 flex min-h-12 -translate-x-1/2 -rotate-3 items-center rounded-full border-3 border-foreground bg-white px-6 text-lg font-extrabold whitespace-nowrap ${FADE} ${saved ? "opacity-100" : "translate-y-4 opacity-0"}`}
        >
          남겼어요
        </span>
        <span
          className={`field flex items-center outline-3 -outline-offset-3 outline-foreground ${typed ? "" : "text-muted"}`}
        >
          {typed || "떨어진 것 적기"}
        </span>
        <span className="relative mt-3 mr-[2px] block">
          <span
            style={{ boxShadow: BUTTON_DEPTH }}
            className={`${PRIMARY_FACE} ${pressed ? "translate-x-[2px] translate-y-[6px] [--depth:0px]" : ""}`}
          >
            {typed ? `${typed} 남기기` : "남기기"}
          </span>
          <Tap on={pressed} className="top-2 left-1/2 -ml-6" />
        </span>
      </div>
    </Phone>
  );
}

const SHOPPING = ["치약", "바디로션", "토마토"];

// 0 6시 59분, 1 7시에 알림이 온다, 2 누른다, 3 영수증이 열린다
const ALARM_TIMES = [900, 1700, 350, 2000];

export function AlarmDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const scene = useScenes(ref, ALARM_TIMES, 1);
  const clock = scene === 0 ? "6:59" : "7:00";
  const opened = scene === 3;

  return (
    <Phone ref={ref} clock={opened ? clock : ""}>
      <MiniReceipt rows={SHOPPING.map((name) => ({ name }))} />
      <div
        className={`absolute inset-0 z-10 bg-[#ebebeb] px-4 pt-20 ${FADE} ${opened ? "-translate-y-full" : ""}`}
      >
        <p className="text-center text-lg font-bold">12월 20일 일요일</p>
        <p className="text-center text-[88px] leading-none font-extrabold tracking-[-0.04em]">
          {clock}
        </p>
        <div
          className={`relative mt-12 flex items-center gap-3 rounded-3xl bg-white p-4 ${FADE} ${scene === 0 ? "-translate-y-6 opacity-0" : ""} ${scene === 2 ? "scale-95" : ""}`}
        >
          <Image
            src="/icon-192.png"
            alt=""
            width={44}
            height={44}
            className="rounded-xl"
          />
          <div>
            <p className="text-base font-extrabold">돌아오는 길에 사세요</p>
            <p className="text-base leading-snug">
              오늘 살 것 3개: 치약, 바디로션 외 1개
            </p>
          </div>
          <Tap on={scene === 2} className="top-5 left-1/2" />
        </div>
      </div>
    </Phone>
  );
}

// 아래 것부터 세 번 누르고(1, 3, 5) 도장이 찍힌다(7)
const CHECK_TIMES = [700, 300, 400, 300, 400, 300, 600, 2300];

export function CheckDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const scene = useScenes(ref, CHECK_TIMES, 7);

  return (
    <Phone ref={ref} clock="7:24">
      <MiniReceipt
        rows={SHOPPING.map((name, i) => {
          const tapAt = (SHOPPING.length - i) * 2 - 1;
          return { name, tapped: scene === tapAt, bought: scene >= tapAt };
        })}
        stamped={scene === 7}
      />
    </Phone>
  );
}
