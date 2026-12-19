"use client";

import { useEffect, useRef, useState } from "react";
import { EdgeRunner } from "../receipt/edge-runner";
import { CHUBBY, PAPER_SHADOW, Teeth } from "../receipt/parts";
import { AlarmDemo, CheckDemo, MiniReceipt, SaveDemo } from "./demos";
import { StartForm } from "./start-form";

// 순서는 docs/slices.md의 핵심 흐름(S4 남기기, S5 알림, S6 체크)과 같다.
const FEATURES = [
  {
    who: "떨어진 걸 본 사람",
    title: "본 자리에서 한 줄 남기기",
    lines: ["이름만 적으면 끝이에요.", "장소나 날짜는 묻지 않아요."],
    Demo: SaveDemo,
  },
  {
    who: "집에 오는 사람",
    title: "집에 올 때 알림 받기",
    lines: ["정해 둔 시간에 하루 한 번 알려 드려요.", "애써 떠올리지 않아도 돼요."],
    Demo: AlarmDemo,
  },
  {
    who: "장 보는 사람",
    title: "사면서 하나씩 체크하기",
    lines: ["산 것을 누르면 줄이 그어져요.", "다 사면 도장이 쾅 찍혀요."],
    Demo: CheckDemo,
  },
];

const PAPER = { "--paper": PAPER_SHADOW } as React.CSSProperties;

export function Landing() {
  // 기능을 하나 볼 때마다 고양이가 3분의 1바퀴씩 달린다.
  const [seen, setSeen] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sections = [...(listRef.current?.children ?? [])];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          const count = sections.indexOf(target) + 1;
          setSeen((now) => Math.max(now, count));
        }
      },
      { threshold: 0.6 },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <main className="flex flex-1 flex-col overflow-clip bg-background">
      {/* 휴대폰에서는 글이 영수증 안에, PC에서는 왼쪽 글과 오른쪽 영수증으로 */}
      <div className="mx-auto grid w-full max-w-sm items-center gap-8 px-7 pt-9 pb-16 md:max-w-3xl md:grid-cols-2 md:gap-16 md:pt-20 md:pb-24">
        <div>
          <article style={PAPER} className="max-md:[filter:var(--paper)]">
            <div className="max-md:rounded-t-[6px] max-md:bg-white max-md:px-6 max-md:pt-6 max-md:pb-2">
              <p className="text-lg font-extrabold">올 때 살 것 메모</p>
              <h1 style={CHUBBY} className="title mt-3">
                까먹어도
                <br />
                괜찮아요
              </h1>
              <p className="mt-4 text-sm font-bold">
                운동하고 오는 길에 장 보는 사람을 위해
              </p>
              <p className="mt-1 mb-5 text-xl leading-snug font-extrabold">
                떨어진 걸 한 줄로 남기면,
                <br />
                집에 올 때 알려 드려요.
              </p>
              <p className="flex justify-between border-t-4 border-dotted border-foreground pt-4 pb-2 text-lg font-extrabold">
                <span>필요한 회원가입</span>
                <span>0번</span>
              </p>
            </div>
            <Teeth className="-mt-px w-full md:hidden" />
          </article>
          <div className="mt-8 md:mt-6">
            <StartForm />
          </div>
        </div>
        <div inert aria-hidden="true" className="select-none max-md:hidden">
          <MiniReceipt
            className=""
            rows={[
              { name: "치약" },
              { name: "바디로션" },
              { name: "토마토" },
            ]}
          />
        </div>
      </div>

      <div ref={listRef} className="mx-auto w-full max-w-sm px-7 md:max-w-3xl">
        {FEATURES.map(({ who, title, lines, Demo }) => (
          <section
            key={title}
            className="grid gap-8 border-b-4 border-dotted border-foreground pt-12 first:pt-0 md:grid-cols-2 md:items-center md:pt-16"
          >
            <div>
              <p className="text-sm font-bold text-muted">{who}</p>
              <h2 className="mt-2 text-2xl leading-snug font-extrabold">
                {title}
              </h2>
              <p className="mt-3">
                {lines[0]}
                <br />
                {lines[1]}
              </p>
            </div>
            <Demo />
          </section>
        ))}
      </div>

      <div className="mx-auto w-full max-w-sm px-7 pt-12 pb-16">
        <p className="mb-6 text-center text-2xl font-extrabold">
          지금 떨어진 것부터 남겨요
        </p>
        <StartForm />
      </div>

      <EdgeRunner progress={seen / FEATURES.length} />
    </main>
  );
}
