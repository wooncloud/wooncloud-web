import { notFound } from "next/navigation";

/** 없는 주소도 사이트의 404 화면으로 보여 준다 */
export default function MissingPage() {
  notFound();
}
