import Link from "next/link";
import { BUTTON_DEPTH } from "../parts";

// 화면 아래에 붙은 시작 버튼. 진짜 시작 화면(/login)으로 간다.
export function StartBar() {
  return (
    <div className="sticky bottom-0 bg-background">
      <div className="mx-auto w-full max-w-sm px-7 pt-4 pb-9">
        <Link
          href="/login"
          className="group mr-[2px] block touch-manipulation rounded-full select-none focus-visible:outline-3 focus-visible:outline-offset-8 focus-visible:outline-foreground"
        >
          <span
            style={{ boxShadow: BUTTON_DEPTH }}
            className="flex min-h-14 items-center justify-center rounded-full border-3 border-foreground bg-primary px-5 text-lg font-extrabold transition-[translate,box-shadow] duration-200 ease-out [--depth:1px] group-active:translate-x-[2px] group-active:translate-y-[6px] group-active:duration-0 group-active:[--depth:0px]"
          >
            게스트로 시작하기
          </span>
        </Link>
      </div>
    </div>
  );
}
