import { NoticeReceipt } from "../receipt/notice-receipt";
import { PrimaryLink } from "../receipt/parts";

// 인터넷이 아예 없을 때. 미리 담아 둔 것을 보여 주므로 자바스크립트 없이도 돌아가야 한다.
export default function OfflinePage() {
  return (
    <NoticeReceipt
      title={["인터넷이", "끊겼어요"]}
      total={["남겨 둔 것", "그대로"]}
      action={<PrimaryLink href="/">다시 불러오기</PrimaryLink>}
    >
      남겨 둔 것은 지워지지 않았어요. 인터넷을 연결하고 다시 불러와 주세요.
    </NoticeReceipt>
  );
}
