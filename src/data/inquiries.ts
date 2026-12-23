import "server-only";
import { query } from "@/lib/db";
import { toPlainText } from "@/lib/content";
import type { PasswordScheme } from "@/lib/password";
import { getSessionMember } from "@/lib/session";

export const PAGE_SIZE = 10;

export interface InquiryListItem {
  id: number;
  title: string;
  author_name: string;
  is_secret: boolean;
  date: string;
  replies: InquiryReplyItem[];
}

export type InquiryReplyItem = Omit<InquiryListItem, "replies">;

export async function getInquiryPage(page: number) {
  const columns = `id, title, author_name, is_secret,
    to_char(created_at AT TIME ZONE 'Asia/Seoul', 'YYYY-MM-DD') AS date`;
  const questions = await query<InquiryReplyItem>(
    `SELECT ${columns} FROM inquiries WHERE parent_id IS NULL
     ORDER BY created_at DESC, id DESC LIMIT $1 OFFSET $2`,
    [PAGE_SIZE, (page - 1) * PAGE_SIZE]
  );
  const replies = await query<InquiryReplyItem & { parent_id: number }>(
    `SELECT parent_id, ${columns} FROM inquiries WHERE parent_id = ANY($1) ORDER BY id`,
    [questions.map((question) => question.id)]
  );
  const items: InquiryListItem[] = questions.map((question) => ({
    ...question,
    replies: replies.filter((reply) => reply.parent_id === question.id),
  }));
  const [{ total }] = await query<{ total: number }>(
    "SELECT count(*)::int AS total FROM inquiries WHERE parent_id IS NULL"
  );
  return { items, total, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export interface InquiryPost {
  id: number;
  title: string;
  author: string;
  date: string;
  /** null이면 비밀글이라 볼 수 없음. 잠긴 내용은 브라우저로 보내지 않습니다. */
  content: string | null;
}

interface PostRow {
  id: number;
  parent_id: number | null;
  member_id: number | null;
  title: string;
  author_name: string;
  date: string;
  content: string;
  content_format: "text" | "html";
  is_secret: boolean;
  password_hash: string | null;
  password_scheme: PasswordScheme;
}

/** 원글이 맨 앞, 답변이 그 뒤에 옵니다. */
export async function getThreadRows(id: number): Promise<PostRow[]> {
  const rows = await query<PostRow>(
    `SELECT id, parent_id, member_id, title, author_name, content, content_format, is_secret,
            password_hash, password_scheme,
            to_char(created_at AT TIME ZONE 'Asia/Seoul', 'YYYY-MM-DD HH24:MI') AS date
     FROM inquiries WHERE id = $1 OR parent_id = $1 ORDER BY parent_id NULLS FIRST, id`,
    [id]
  );
  return rows[0]?.parent_id === null ? rows : [];
}

export function toPosts(rows: PostRow[], unlocked: boolean): InquiryPost[] {
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    author: row.author_name,
    date: row.date,
    content: row.is_secret && !unlocked ? null : toPlainText(row.content, row.content_format),
  }));
}

/** 관리자와 글쓴이 회원은 비밀글도 볼 수 있습니다. */
export async function getInquiryThread(id: number) {
  const rows = await getThreadRows(id);
  if (rows.length === 0) return null;
  const member = await getSessionMember();
  const isAdmin = member?.role === "admin";
  const unlocked = isAdmin || (member !== null && rows[0].member_id === member.id);
  return {
    posts: toPosts(rows, unlocked),
    canUnlock: rows[0].password_hash !== null,
    isAdmin,
  };
}
