import { NextResponse } from "next/server";

import { getSupabaseClient } from "@/lib/supabase/client";

// Supabase 무료 플랜은 7일간 활동이 없으면 프로젝트를 일시정지한다.
// 같은 프로젝트를 문의 폼(이 사이트)과 게임 클라우드 세이브가 함께 쓰므로,
// Vercel Cron(vercel.json)이 매일 이 경로를 호출해 DB를 깨워 둔다.
// public.keep_alive() 는 테이블을 읽지 않고 now() 만 돌려주는 함수다.
export const dynamic = "force-dynamic";
// Next 14 는 POST fetch 도 데이터 캐시에 담는다. 캐시가 응답하면 DB 를 건드리지
// 않아 keep-alive 가 무의미해지므로 이 경로의 모든 fetch 를 캐시하지 않는다.
export const fetchCache = "force-no-store";

export async function GET(request: Request) {
  // CRON_SECRET 이 설정돼 있으면 Vercel Cron 호출만 받는다.
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ status: "unauthorized" }, { status: 401 });
  }

  const { data, error } = await getSupabaseClient().rpc("keep_alive");

  if (error) {
    console.error("Supabase keep-alive error:", error.message);
    return NextResponse.json(
      { status: "error", error: error.message },
      { status: 500 },
    );
  }

  return NextResponse.json({ status: "ok", dbTime: data });
}
