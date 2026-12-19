"use client";

import { useEffect, useRef } from "react";
import { Cat, REST, RUN } from "../cat";

// 화면 끝에서 길 한가운데까지의 거리
const INSET = 8;
// 길이 모서리를 도는 둥근 정도
const CORNER = 40;
const RUN_MS = 800;
// 발이 한 번 바뀌는 거리
const STRIDE = 44;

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

// pointAt과 같은 자리에서 출발해 같은 방향으로 도는 길 그림
function trackPath(width: number, height: number) {
  const c = CORNER;
  return `M${c} ${height}H${width - c}A${c} ${c} 0 0 0 ${width} ${height - c}V${c}A${c} ${c} 0 0 0 ${width - c} 0H${c}A${c} ${c} 0 0 0 0 ${c}V${height - c}A${c} ${c} 0 0 0 ${c} ${height}Z`;
}

// progress: 0이면 출발, 1이면 한 바퀴 완주. 지나온 길은 라임색으로 찬다.
export function EdgeRunner({ progress }: { progress: number }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const runnerRef = useRef<HTMLDivElement>(null);
  const current = useRef<number | null>(null);

  useEffect(() => {
    const track = trackRef.current;
    const runner = runnerRef.current;
    if (!track || !runner) return;

    function place(at: number, limbs: string, backward = false) {
      if (!track || !runner) return;
      const { x, y, angle } = pointAt(
        at,
        track.clientWidth,
        track.clientHeight,
      );
      runner.style.transform = `translate(${x}px, ${y}px) rotate(${angle}deg) scaleX(${backward ? -1 : 1})`;
      runner.style.visibility = "visible";
      const road = trackPath(track.clientWidth, track.clientHeight);
      track.querySelectorAll("[data-road]").forEach((path) => {
        path.setAttribute("d", road);
      });
      track
        .querySelectorAll<SVGPathElement>("[data-filled]")
        .forEach((path) => {
          path.style.strokeDasharray = `${at} 2`;
          // 길이가 0이어도 둥근 끝이 점으로 남으므로 숨긴다
          path.style.visibility = at > 0 ? "visible" : "hidden";
        });
      runner
        .querySelectorAll("[data-limbs]")
        .forEach((path) => path.setAttribute("d", limbs));
      current.current = at;
    }

    const from = current.current ?? progress;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;

    if (still || from === progress) {
      place(progress, REST);
    } else {
      const { lap } = pointAt(0, track.clientWidth, track.clientHeight);
      const startedAt = performance.now();
      const step = (now: number) => {
        const time = Math.min(1, Math.max(0, (now - startedAt) / RUN_MS));
        const eased = time * time * (3 - 2 * time);
        const at = from + (progress - from) * eased;
        if (time === 1) {
          place(progress, REST);
          return;
        }
        const foot = Math.floor((at * lap) / STRIDE) % 2;
        place(at, RUN[foot], progress < from);
        frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    }

    const onResize = () => place(current.current ?? progress, REST);
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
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
      <svg
        className="absolute inset-0 size-full overflow-visible fill-none"
        strokeLinecap="round"
      >
        <path
          data-road
          data-filled
          pathLength="1"
          className="invisible stroke-primary"
          strokeWidth="5"
        />
      </svg>
      <div
        ref={runnerRef}
        className="invisible absolute -top-8 -left-[22.4px] h-8 w-[44.8px] origin-bottom"
      >
        <Cat />
      </div>
    </div>
  );
}
