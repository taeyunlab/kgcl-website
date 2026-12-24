import type { NextRequest } from "next/server";
import { query } from "@/lib/db";
import { id as toId } from "@/lib/request";

// 새 글 번호가 삭제한 광고 글 번호와 겹칠 수 있어, 옛 사이트에서 옮긴 글만 연결합니다.
const MIGRATED = "created_at < '2026-12-22T00:00:00+09:00'";

/** 옛 게시판의 글 주소(wr_id). 목록 주소는 next.config.ts에서 처리합니다. */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const board = params.get("bo_table");
  const postId = toId(params.get("wr_id"));

  let path: string | null = null;
  if (board === "sub0501") {
    const [notice] = await query<{ id: number }>(
      `SELECT id FROM notices WHERE id = $1 AND ${MIGRATED}`,
      [postId]
    );
    if (notice) path = `/community/notice/${notice.id}`;
  } else if (board === "sub0502") {
    const [inquiry] = await query<{ id: number }>(
      `SELECT COALESCE(parent_id, id) AS id FROM inquiries WHERE id = $1 AND ${MIGRATED}`,
      [postId]
    );
    if (inquiry) path = `/community/inquiry/${inquiry.id}`;
  }

  if (path) return new Response(null, { status: 308, headers: { Location: path } });

  // 410은 "영구 삭제"라는 뜻이라 검색엔진이 광고 글 주소를 목록에서 뺍니다.
  return new Response(
    `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>삭제된 글입니다</title></head><body><p>삭제된 글입니다.</p><p><a href="/">경기화학물류 홈으로</a></p></body></html>`,
    { status: 410, headers: { "Content-Type": "text/html; charset=utf-8" } }
  );
}
