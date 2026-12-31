import { notFound } from "next/navigation";

// 없으면 브라우저가 404 화면의 제목을 layout 의 홈 제목으로 덮는다
export { generateMetadata } from "../not-found";

/** 없는 주소도 사이트의 404 화면으로 보여 준다 */
export default function MissingPage() {
  notFound();
}
