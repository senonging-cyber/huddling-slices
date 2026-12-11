import { LoginForm } from "./login-form";

// 로그인 여부 확인과 이동은 proxy.ts가 맡는다.
export default function LoginPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 p-6">
      <h1 className="text-xl font-semibold">로그인</h1>
      <LoginForm />
    </main>
  );
}
