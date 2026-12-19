import { NoticeReceipt } from "./receipt/notice-receipt";
import { PrimaryLink } from "./receipt/parts";

// 없는 주소로 들어왔을 때
export default function NotFound() {
  return (
    <NoticeReceipt
      title={["여기는", "없어요"]}
      total={["이 주소에 있는 것", "0개"]}
      action={<PrimaryLink href="/">처음으로</PrimaryLink>}
    >
      주소가 잘못됐어요. 아래 버튼을 누르면 처음으로 가요.
    </NoticeReceipt>
  );
}
