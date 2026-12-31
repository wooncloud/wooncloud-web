import type { Instrumentation } from "next";
import { reportError } from "@/lib/report";

/**
 * 지어낸 머리글을 읽지 못해 Next 가 던지는 오류. 고장이 아니고,
 * 남기면 누구나 요청 한 번으로 공개 이슈를 열 수 있다.
 */
const FORGED = /^The router state header was /;

/** 라우트와 페이지에서 아무도 잡지 못한 서버 오류. 뒤에서 다시 만들던 페이지의 오류도 온다 */
export const onRequestError: Instrumentation.onRequestError = async (
  error,
  { path },
) => {
  if (error instanceof Error && FORGED.test(error.message)) return;
  await reportError(error, { path });
};
