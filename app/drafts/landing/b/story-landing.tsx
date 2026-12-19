"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Cat, REST, RUN } from "../../cat";
import { CHUBBY, Icon, PAPER_SHADOW, Teeth } from "../../parts";
import { StartBar } from "../start-bar";

// 화면을 내리지 않아도 고양이가 길 위에 보이게 먼저 그려 두는 길이
const HEAD_START = 30;
// 발이 한 번 바뀌는 거리
const STRIDE = 24;

export function StoryLanding() {
  const roadRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const catRef = useRef<HTMLDivElement>(null);
  const [arrived, setArrived] = useState(false);

  // 화면을 내린 만큼 고양이가 길을 따라 내려가고, 맨 아래에서 도착한다.
  useEffect(() => {
    const road = roadRef.current;
    const line = lineRef.current;
    const cat = catRef.current;
    if (!road || !line || !cat) return;
    let last = 0;
    let stop = 0;

    const pose = (limbs: string) =>
      cat
        .querySelectorAll("[data-limbs]")
        .forEach((path) => path.setAttribute("d", limbs));

    const follow = () => {
      const room = document.documentElement.scrollHeight - innerHeight;
      const passed = room > 0 ? Math.min(1, Math.max(0, scrollY / room)) : 1;
      const y = HEAD_START + (road.clientHeight - HEAD_START) * passed;
      line.style.height = `${y}px`;
      cat.style.transform = `translateY(${y}px) rotate(90deg) scaleX(${y < last ? -1 : 1})`;
      cat.style.visibility = "visible";
      if (y !== last) pose(RUN[Math.floor(y / STRIDE) % 2]);
      last = y;
      setArrived(passed > 0.95);
      clearTimeout(stop);
      stop = window.setTimeout(() => pose(REST), 120);
    };

    follow();
    window.addEventListener("scroll", follow, { passive: true });
    window.addEventListener("resize", follow);
    return () => {
      clearTimeout(stop);
      window.removeEventListener("scroll", follow);
      window.removeEventListener("resize", follow);
    };
  }, []);

  return (
    <main className="flex flex-1 flex-col overflow-x-clip bg-background">
      <div className="mx-auto w-full max-w-sm flex-1 px-7 pt-14 pb-10">
        <h1
          style={CHUBBY}
          className="text-[46px] leading-[1.12] font-extrabold tracking-[-0.04em]"
        >
          휴지 떨어졌네,
          <br />올 때 사야지
        </h1>
        <p className="mt-4">
          그 생각, 한 줄만 남기세요. 집에 올 때 알려 드려요.
        </p>

        <div ref={roadRef} className="relative mt-10">
          <div
            ref={lineRef}
            aria-hidden="true"
            className="absolute top-0 -left-3 w-[5px] rounded-full bg-primary"
          />
          <div
            ref={catRef}
            aria-hidden="true"
            className="invisible absolute -top-8 -left-[31.9px] h-8 w-[44.8px] origin-bottom"
          >
            <Cat />
          </div>

          <ol className="flex flex-col gap-16 pl-8">
            <Scene when="아침, 욕실에서" title="본 자리에서 한 줄 남겨요">
              <div className="flex min-h-13 items-center rounded-full bg-[#ebebeb] px-5">
                휴지
              </div>
            </Scene>

            <Scene when="오전 8:00, 돌아오는 길" title="알림이 한 번 와요">
              <div className="rounded-[6px] bg-[#ebebeb] p-5">
                <p className="text-lg font-extrabold">돌아오는 길에 사세요</p>
                <p className="mt-1">오늘 살 것 3개: 휴지, 바디로션 외 1개</p>
              </div>
            </Scene>

            <Scene when="가게에서" title="사면서 체크하면 끝이에요">
              <div className="relative" style={{ filter: PAPER_SHADOW }}>
                <ul className="rounded-t-[6px] bg-white px-6 pt-4 pb-2">
                  {["휴지", "바디로션", "치약"].map((name) => (
                    <li key={name} className="flex min-h-14 items-center gap-3">
                      <span className="flex size-8 items-center justify-center rounded-full bg-foreground text-primary">
                        <Icon path="m4 10.5 4 4 8-9" />
                      </span>
                      <span className="text-xl font-bold text-muted line-through decoration-3">
                        {name}
                      </span>
                    </li>
                  ))}
                </ul>
                <Teeth className="-mt-px w-full" />
                <div
                  className={`absolute right-3 bottom-8 flex size-32 -rotate-12 items-center justify-center rounded-full border-4 border-foreground bg-primary p-1.5 transition-[scale,opacity] duration-200 ease-in motion-reduce:transition-none ${arrived ? "" : "scale-[2] opacity-0"}`}
                >
                  <span className="flex size-full items-center justify-center rounded-full border-3 border-dotted border-foreground text-center text-2xl leading-[1.1] font-extrabold">
                    다
                    <br />
                    샀어요
                  </span>
                </div>
              </div>
            </Scene>
          </ol>
        </div>

        <p className="mt-16 text-lg font-extrabold">
          이메일도 비밀번호도 필요 없어요.
        </p>
      </div>
      <StartBar />
    </main>
  );
}

function Scene({
  when,
  title,
  children,
}: {
  when: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <li>
      <p className="text-sm font-bold text-muted">{when}</p>
      <h2 className="mt-1 text-xl font-extrabold">{title}</h2>
      {/* 앱 화면의 한 조각을 보여 주는 그림. 누를 수 없다. */}
      <div aria-hidden="true" className="mt-4">
        {children}
      </div>
    </li>
  );
}
