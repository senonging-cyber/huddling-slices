import { StartForm } from "./start-form";

// 이미 시작한 사람인지 확인하고 이동시키는 일은 proxy.ts가 맡는다.
export default function LoginPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 p-6">
      <h1 className="text-xl font-semibold">시작하기</h1>
      <p className="text-sm text-gray-600">
        이메일도 비밀번호도 필요 없어요. 이 브라우저에서만 내 목록이 보여요.
      </p>
      <StartForm />
    </main>
  );
}
