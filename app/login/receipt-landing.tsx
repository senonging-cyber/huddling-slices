"use client";

import { useEffect, useState } from "react";
import { EdgeRunner } from "../receipt/edge-runner";
import { CHUBBY, Icon, PAPER_SHADOW, Teeth } from "../receipt/parts";
import { StartForm } from "./start-form";

const STEPS = [
  "본 자리에서 한 줄 남기기",
  "집에 올 때 알림 받기",
  "사면서 하나씩 체크하기",
];

export function ReceiptLanding() {
  // 화면이 열리면 위에서부터 하나씩 체크되고, 고양이가 그만큼 달린다.
  const [done, setDone] = useState(0);

  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timers = STEPS.map((_, i) =>
      setTimeout(() => setDone(i + 1), still ? 0 : 900 + i * 1100),
    );
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <main className="flex flex-1 flex-col overflow-clip bg-background">
      <div className="mx-auto w-full max-w-sm flex-1 px-7 pt-9 pb-10">
        <article style={{ filter: PAPER_SHADOW }}>
          <div className="rounded-t-[6px] bg-white px-6 pt-6 pb-2">
            <div className="flex justify-between text-sm font-bold">
              <span>올 때 살 것 메모</span>
              <span>알림은 하루 한 번</span>
            </div>
            <h1
              style={CHUBBY}
              className="mt-4 text-[46px] leading-[1.12] font-extrabold tracking-[-0.04em]"
            >
              까먹어도
              <br />
              괜찮아요
            </h1>
            <p className="mt-4">
              떨어진 걸 보면 한 줄만 남기세요. 집에 올 때 알려 드려요.
            </p>
            <ol className="mt-6 border-t-4 border-dotted border-foreground py-2">
              {STEPS.map((step, i) => (
                <li key={step} className="flex min-h-14 items-center gap-3">
                  <span
                    aria-hidden="true"
                    className={`flex size-8 shrink-0 items-center justify-center rounded-full border-3 border-foreground ${i < done ? "bg-foreground text-primary" : ""}`}
                  >
                    {i < done ? <Icon path="m4 10.5 4 4 8-9" /> : null}
                  </span>
                  <span className="text-lg leading-snug font-extrabold">
                    {step}
                  </span>
                </li>
              ))}
            </ol>
            <p className="flex justify-between border-t-4 border-dotted border-foreground pt-4 pb-2 text-lg font-extrabold">
              <span>필요한 회원가입</span>
              <span>0번</span>
            </p>
          </div>
          <Teeth className="-mt-px w-full" />
        </article>
      </div>
      <EdgeRunner progress={done / STEPS.length} />
      <StartForm />
    </main>
  );
}
