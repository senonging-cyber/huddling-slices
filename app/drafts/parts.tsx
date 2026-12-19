// 연습 화면들이 같이 쓰는 영수증 조각

// 비스듬히 튀어나온 입체 두께. 1px씩 겹쳐서 모서리까지 이어지게 한다.
export const steps = (count: number) =>
  Array.from({ length: count }, (_, i) => i + 1);

// 누르는 버튼의 두께. 거의 아래로만 튀어나오고, 누르면 --depth가 0이 된다.
export const BUTTON_DEPTH = steps(6)
  .map(
    (n) =>
      `calc(var(--depth) * ${n / 3}) calc(var(--depth) * ${n}) 0 var(--color-foreground)`,
  )
  .join(",");
// 영수증은 검은 틀 없이 옅은 그림자로만 바탕에서 떠 보인다.
export const PAPER_SHADOW =
  "drop-shadow(0 1px 1px rgb(0 0 0 / 0.08)) drop-shadow(0 6px 14px rgb(0 0 0 / 0.1))";

// 글자에 같은 색 테두리를 둘러서 더 통통하게 만든다.
export const CHUBBY = {
  WebkitTextStroke: "1px currentColor",
  strokeLinejoin: "round",
} as const;

// 영수증 아래쪽의 작은 톱니. 끝만 살짝 둥글다
const TEETH = `M0 0${"l5 9q2 3 4 0l5 -9".repeat(20)}`;

export function Teeth({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 280 11"
      preserveAspectRatio="none"
      className={`block h-[11px] overflow-visible fill-white ${className}`}
    >
      <path d={TEETH} />
    </svg>
  );
}

export function Icon({ path, width = 3.5 }: { path: string; width?: number }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className="size-4 fill-none stroke-current"
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
}
