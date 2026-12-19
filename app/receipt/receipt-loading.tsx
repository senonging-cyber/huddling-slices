import { BlankRows, PAPER_SHADOW, PrimaryButton, Teeth } from "./parts";

// 살 것을 불러오는 동안 보이는 빈 영수증. 자리와 크기가 진짜 화면과 같다.
export function ReceiptLoading() {
  return (
    <main className="flex flex-1 flex-col overflow-clip bg-background">
      <p role="status" className="sr-only">
        불러오는 중…
      </p>
      <div
        aria-hidden="true"
        className="mx-auto w-full max-w-sm flex-1 px-7 pt-9 pb-10"
      >
        <div style={{ filter: PAPER_SHADOW }}>
          <div className="rounded-t-[6px] bg-white px-6 pt-6 pb-2">
            <div className="flex h-5 items-center justify-between">
              <span className="h-3 w-20 rounded-full bg-[#ebebeb]" />
              <span className="h-3 w-24 rounded-full bg-[#ebebeb]" />
            </div>
            <div className="mt-4 mb-6 flex h-14 items-center">
              <span className="h-9 w-52 rounded-full bg-[#ebebeb]" />
            </div>
            <BlankRows />
            <div className="h-12 border-t-4 border-dotted border-foreground" />
          </div>
          <Teeth className="-mt-px w-full" />
        </div>
      </div>
      <div aria-hidden="true" className="sticky bottom-0 bg-background">
        <div className="mx-auto flex w-full max-w-sm flex-col gap-3 px-7 pt-4 pb-9">
          <div className="field" />
          <PrimaryButton disabled>남기기</PrimaryButton>
        </div>
      </div>
    </main>
  );
}
