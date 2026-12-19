import Link from "next/link";

// 여러 화면이 같이 쓰는 조각. 크기와 색의 기준은 docs/design.md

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

const PRIMARY_FRAME =
  "group mr-[2px] touch-manipulation rounded-full select-none focus-visible:outline-3 focus-visible:outline-offset-8 focus-visible:outline-foreground";
export const PRIMARY_FACE =
  "flex min-h-14 items-center justify-center rounded-full border-3 border-foreground bg-primary px-5 text-lg font-extrabold transition-[translate,box-shadow] duration-200 ease-out [--depth:1px]";

// 주 버튼. 버튼 자리는 그대로 있고 윗면만 움직인다.
// 내려갈 때는 바로, 올라올 때는 천천히.
export function PrimaryButton({
  disabled,
  onClick,
  children,
}: {
  disabled?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className={`${PRIMARY_FRAME} disabled:opacity-50`}
    >
      <span
        style={{ boxShadow: BUTTON_DEPTH }}
        className={`${PRIMARY_FACE} group-enabled:group-active:translate-x-[2px] group-enabled:group-active:translate-y-[6px] group-enabled:group-active:duration-0 group-enabled:group-active:[--depth:0px]`}
      >
        {children}
      </span>
    </button>
  );
}

// 주 버튼과 똑같이 생긴 링크. 다른 화면으로 갈 때 쓴다.
export function PrimaryLink({
  href,
  children,
}: {
  href: "/";
  children: React.ReactNode;
}) {
  return (
    <Link href={href} className={PRIMARY_FRAME}>
      <span
        style={{ boxShadow: BUTTON_DEPTH }}
        className={`${PRIMARY_FACE} group-active:translate-x-[2px] group-active:translate-y-[6px] group-active:duration-0 group-active:[--depth:0px]`}
      >
        {children}
      </span>
    </Link>
  );
}

// 살 것이 하나도 없을 때의 빈 줄. 적는 글자가 첫 줄에 바로 나타난다.
export function BlankRows({ typed = "" }: { typed?: string }) {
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
