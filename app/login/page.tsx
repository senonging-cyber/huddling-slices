import { Landing } from "./landing";

// 처음 온 사람이 보는 랜딩. 주소가 /여도 시작 전이면 proxy.ts가 이 화면을 보여 준다.
// 이미 시작한 사람인지 확인하고 이동시키는 일도 proxy.ts가 맡는다.
export default function LoginPage() {
  return <Landing />;
}
