"use client";

import { useEffect, useRef } from "react";
import { Cat, RUN_FRAMES } from "./cat";

// 화면 끝에서 길 한가운데까지의 거리
const INSET = 8;
// 길이 모서리를 도는 둥근 정도
const CORNER = 40;
const RUN_MS = 800;
// 달리는 그림 한 장을 보여 주는 시간. 제자리에서는 느긋하게 움직인다.
const FRAME_MS = 80;
const IDLE_FRAME_MS = 140;
// 뒤에 따라오는 세 줄. 발밑에서 안쪽으로 떨어진 거리
const STRIPES = [
  { inward: 7.5, color: "stroke-primary" },
  { inward: 10.5, color: "stroke-foreground" },
  { inward: 13.5, color: "stroke-primary" },
];
const STRIPE_WIDTH = 3;
// 이 길이마다 줄이 한 칸씩 오르내려 물결처럼 보인다
const WAVE = 24;

// 왼쪽 아래에서 출발해 아래, 오른쪽, 위, 왼쪽 순서로 도는 길.
// 발은 늘 길을 밟으므로 위쪽에서는 거꾸로 매달린다.
function pointAt(progress: number, width: number, height: number) {
  const arc = (Math.PI / 2) * CORNER;
  const sides = [width, height, width, height].map((s) => s - CORNER * 2);
  const lap = sides.reduce((sum, side) => sum + side + arc, 0);
  // 각 변을 지날 때의 시작점과 나아가는 방향
  const starts = [
    [CORNER, height, 1, 0],
    [width, height - CORNER, 0, -1],
    [width - CORNER, 0, -1, 0],
    [0, CORNER, 0, 1],
  ];
  let rest = progress * lap;
  for (let i = 0; i < 4; i++) {
    const [x, y, dx, dy] = starts[i];
    if (rest <= sides[i]) {
      return { x: x + dx * rest, y: y + dy * rest, angle: -90 * i, lap };
    }
    rest -= sides[i];
    if (rest <= arc) {
      const turn = rest / CORNER;
      const forward = Math.sin(turn) * CORNER;
      const inward = (1 - Math.cos(turn)) * CORNER;
      return {
        x: x + dx * (sides[i] + forward) + dy * inward,
        y: y + dy * (sides[i] + forward) - dx * inward,
        angle: -90 * i - (turn * 180) / Math.PI,
        lap,
      };
    }
    rest -= arc;
  }
  return { x: CORNER, y: height, angle: -360, lap };
}

// 출발한 곳부터 고양이가 있는 곳까지, 계단처럼 오르내리는 줄 하나
function stripePath(
  at: number,
  width: number,
  height: number,
  inward: number,
  phase: number,
) {
  const { lap } = pointAt(0, width, height);
  const end = at * lap;
  const points: string[] = [];
  for (let k = 0; k * WAVE < end; k++) {
    const away = inward + ((k + phase) % 2) * STRIPE_WIDTH;
    // 모서리에서도 둥글게 이어지도록 한 칸을 넷으로 나눈다
    for (let part = 0; part <= 4; part++) {
      const along = Math.min(end, (k + part / 4) * WAVE);
      const { x, y, angle } = pointAt(along / lap, width, height);
      const turn = (angle * Math.PI) / 180;
      points.push(
        `${(x + Math.sin(turn) * away).toFixed(1)} ${(y - Math.cos(turn) * away).toFixed(1)}`,
      );
    }
  }
  return points.length > 0 ? `M${points.join("L")}` : "";
}

// progress: 0이면 출발, 1이면 한 바퀴 완주. 지나온 길에는 라임색 줄이 남는다.
export function EdgeRunner({ progress }: { progress: number }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const runnerRef = useRef<HTMLDivElement>(null);
  const current = useRef<number | null>(null);

  useEffect(() => {
    const track = trackRef.current;
    const runner = runnerRef.current;
    if (!track || !runner) return;

    function place(at: number, pose: string, phase = 0, backward = false) {
      if (!track || !runner) return;
      const { x, y, angle } = pointAt(
        at,
        track.clientWidth,
        track.clientHeight,
      );
      runner.style.transform = `translate(${x}px, ${y}px) rotate(${angle}deg) scaleX(${backward ? -1 : 1})`;
      runner.style.visibility = "visible";
      track.querySelectorAll("[data-stripe]").forEach((path, i) => {
        path.setAttribute(
          "d",
          stripePath(
            at,
            track.clientWidth,
            track.clientHeight,
            STRIPES[i].inward,
            phase,
          ),
        );
      });
      runner.querySelectorAll<SVGElement>("[data-pose]").forEach((picture) => {
        picture.style.display = picture.dataset.pose === pose ? "" : "none";
      });
      current.current = at;
    }

    const from = current.current ?? progress;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let idle = 0;
    let idleTick = 0;

    function placeRunning(at: number, tick: number, backward = false) {
      const wave = Math.floor(tick / 2) % 2;
      place(at, `run${tick % RUN_FRAMES}`, wave, backward);
    }

    // 멈춘 자리에서도 제자리 달리기를 계속한다
    function rest() {
      if (still) {
        place(progress, "rest");
        return;
      }
      placeRunning(progress, idleTick);
      idle = window.setInterval(() => {
        idleTick++;
        placeRunning(progress, idleTick);
      }, IDLE_FRAME_MS);
    }

    if (still || from === progress) {
      rest();
    } else {
      const startedAt = performance.now();
      const step = (now: number) => {
        const time = Math.min(1, Math.max(0, (now - startedAt) / RUN_MS));
        const eased = time * time * (3 - 2 * time);
        const at = from + (progress - from) * eased;
        if (time === 1) {
          rest();
          return;
        }
        const tick = Math.max(0, Math.floor((now - startedAt) / FRAME_MS));
        placeRunning(at, tick, progress < from);
        frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    }

    const onResize = () => {
      const at = current.current ?? progress;
      if (still) place(at, "rest");
      else placeRunning(at, idleTick);
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(idle);
      window.removeEventListener("resize", onResize);
    };
  }, [progress]);

  return (
    <div
      ref={trackRef}
      aria-hidden="true"
      className="pointer-events-none fixed z-10"
      style={{ inset: INSET }}
    >
      <svg className="absolute inset-0 size-full overflow-visible fill-none">
        {STRIPES.map(({ inward, color }) => (
          <path
            key={inward}
            data-stripe
            className={color}
            strokeWidth={STRIPE_WIDTH}
          />
        ))}
      </svg>
      <div
        ref={runnerRef}
        className="invisible absolute -top-[39px] -left-[30px] h-[39px] w-[60px] origin-bottom"
      >
        <div className="cat-float size-full">
          <Cat />
        </div>
      </div>
    </div>
  );
}
