// Supabase 주소와 공개 키는 .env.local(내 컴퓨터)과 Vercel 환경 변수에서만 읽는다.
// 코드에는 값을 절대 적지 않는다.

export function supabaseUrl(): string {
  const value = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!value) {
    throw new Error(".env.local에 NEXT_PUBLIC_SUPABASE_URL이 비어 있어요.");
  }
  return value;
}

export function supabaseKey(): string {
  const value = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!value) {
    throw new Error(".env.local에 NEXT_PUBLIC_SUPABASE_ANON_KEY가 비어 있어요.");
  }
  return value;
}
