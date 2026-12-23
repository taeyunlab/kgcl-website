import "server-only";
import { query } from "@/lib/db";
import { toPlainText } from "@/lib/content";

export interface NoticeItem {
  id: number;
  category: string;
  title: string;
  author: string;
  date: string;
  content: string;
}

interface NoticeRow {
  id: number;
  title: string;
  author_name: string;
  date: string;
  content: string;
  content_format: "text" | "html";
}

/** 최신 글이 먼저 오는 공지 목록 */
export async function getNotices(limit = 500): Promise<NoticeItem[]> {
  const rows = await query<NoticeRow>(
    `SELECT id, title, author_name, content, content_format,
            to_char(created_at AT TIME ZONE 'Asia/Seoul', 'YYYY-MM-DD') AS date
     FROM notices ORDER BY created_at DESC, id DESC LIMIT $1`,
    [limit]
  );
  return rows.map((row) => ({
    id: row.id,
    category: "공지",
    title: row.title,
    author: row.author_name,
    date: row.date,
    content: toPlainText(row.content, row.content_format),
  }));
}
