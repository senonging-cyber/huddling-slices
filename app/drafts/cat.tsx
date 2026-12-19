// 고양이의 다리와 꼬리. 달릴 때는 쭉 뻗은 그림과 모은 그림을 번갈아 보여 준다.
export const RUN = [
  "M34 24 43 30 50 34M30 25 38 33 43 37M15 24 9 31 3 34M18 25 13 33 8 37M11 20C6 19 4 15 1 15",
  "M34 24 33 31 27 36M31 25 36 32 33 38M15 24 20 31 26 35M18 25 15 32 20 38M11 20C6 20 5 12 2 9",
];
// 멈추면 네 발로 서서 꼬리를 세운다.
export const REST =
  "M35 24 35 38M30 25 30 38M19 25 19 38M14 24 14 38M11 20C5 19 8 10 4 5";

// 귀가 달린 머리
const HEAD =
  "M36 15 36.5 3.5 42 7.2Q44.5 6.6 47 7.2L52.5 3.5 53 15C53 20 49 23 44.5 23S36 20 36 15Z";

// 다리와 꼬리는 [data-limbs]의 d를 RUN이나 REST로 바꿔서 움직인다.
export function Cat() {
  return (
    <svg
      viewBox="0 0 56 40"
      className="size-full overflow-visible fill-none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* 어디서든 보이게 흰 테두리를 먼저 깐다 */}
      <g className="fill-white stroke-white" strokeWidth="5">
        <path data-limbs d={REST} className="fill-none" strokeWidth="9" />
        <path d="M16 21 34 21" strokeWidth="17" />
        <path d={HEAD} />
      </g>
      <path data-limbs d={REST} className="stroke-foreground" strokeWidth="4" />
      <path d="M16 21 34 21" className="stroke-foreground" strokeWidth="12" />
      <path d={HEAD} className="fill-foreground" />
      {/* 목줄과 눈 */}
      <path d="M34.5 17 38 25" className="stroke-primary" strokeWidth="3" />
      <circle cx="41.5" cy="14.5" r="1.9" className="fill-primary" />
      <circle cx="48" cy="14.5" r="1.9" className="fill-primary" />
    </svg>
  );
}
