import { BlankRows, CHUBBY, PAPER_SHADOW, Teeth } from "./parts";

// 문제가 생겼을 때 보이는 안내 영수증. 무슨 일인지와 할 일을 같이 알려 준다.
export function NoticeReceipt({
  title,
  total,
  action,
  children,
}: {
  title: [string, string];
  total: [string, string];
  action: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <main className="flex flex-1 flex-col overflow-clip bg-background">
      <div className="mx-auto w-full max-w-sm flex-1 px-7 pt-9 pb-10">
        <article style={{ filter: PAPER_SHADOW }}>
          <div className="rounded-t-[6px] bg-white px-6 pt-6 pb-2">
            <p className="text-sm font-bold">올 때 살 것 메모</p>
            <h1 style={CHUBBY} className="title mt-4">
              {title[0]}
              <br />
              {title[1]}
            </h1>
            <p className="mt-4 mb-6">{children}</p>
            <BlankRows />
            <p className="flex justify-between border-t-4 border-dotted border-foreground pt-4 pb-2 text-lg font-extrabold">
              <span>{total[0]}</span>
              <span>{total[1]}</span>
            </p>
          </div>
          <Teeth className="-mt-px w-full" />
        </article>
      </div>
      <div className="sticky bottom-0 bg-background">
        <div className="mx-auto flex w-full max-w-sm flex-col px-7 pt-4 pb-9">
          {action}
        </div>
      </div>
    </main>
  );
}
