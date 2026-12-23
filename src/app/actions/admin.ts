"use server";

import { randomInt } from "node:crypto";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { query, transaction } from "@/lib/db";
import { hashPassword, passwordError, verifyPassword, type PasswordScheme } from "@/lib/password";
import { id as toId, text } from "@/lib/request";
import { createSession, requireAdmin } from "@/lib/session";

// 서버 액션은 주소만 알면 누구나 호출할 수 있으므로 모두 requireAdmin()으로 시작합니다.

type Result = { ok: true; message: string } | { ok: false; error: string };

export async function saveReply(inquiryId: number, contentInput: string): Promise<Result> {
  const admin = await requireAdmin();
  const parent = toId(inquiryId);
  const content = text(contentInput, 10000);
  if (!content) return { ok: false, error: "답변 내용을 입력해 주세요." };

  const saved = await transaction(async (client) => {
    const { rows } = await client.query(
      "SELECT title FROM inquiries WHERE id = $1 AND parent_id IS NULL FOR UPDATE",
      [parent]
    );
    if (!rows[0]) return false;
    const updated = await client.query(
      `UPDATE inquiries SET content = $2, content_format = 'text'
       WHERE id = (SELECT min(id) FROM inquiries WHERE parent_id = $1)`,
      [parent, content]
    );
    if (updated.rowCount === 0) {
      // 기존 사이트처럼 답변은 항상 비밀글입니다.
      await client.query(
        `INSERT INTO inquiries (parent_id, member_id, title, content, is_secret, author_name)
         VALUES ($1, $2, $3, $4, true, $5)`,
        [parent, admin.id, `Re: ${rows[0].title}`, content, admin.name || "관리자"]
      );
    }
    return true;
  });
  if (!saved) return { ok: false, error: "문의를 찾을 수 없습니다." };
  refresh();
  return { ok: true, message: "답변을 저장했습니다." };
}

export async function deleteInquiries(ids: number[]): Promise<Result> {
  await requireAdmin();
  const targets = Array.isArray(ids) ? ids.map(toId).filter(Boolean).slice(0, 200) : [];
  if (targets.length === 0) return { ok: false, error: "삭제할 문의를 선택해 주세요." };
  // 답변은 원글과 함께 지워집니다.
  const rows = await query("DELETE FROM inquiries WHERE id = ANY($1) AND parent_id IS NULL RETURNING id", [targets]);
  refresh();
  return { ok: true, message: `${rows.length}건을 삭제했습니다.` };
}

export async function saveNotice(noticeId: number | null, titleInput: string, contentInput: string): Promise<Result> {
  const admin = await requireAdmin();
  const title = text(titleInput, 200);
  const content = text(contentInput, 20000);
  if (!title) return { ok: false, error: "제목을 입력해 주세요." };
  if (!content) return { ok: false, error: "내용을 입력해 주세요." };

  if (noticeId === null) {
    await query("INSERT INTO notices (title, content, author_name) VALUES ($1, $2, $3)", [
      title, content, admin.name || "관리자",
    ]);
  } else {
    await query("UPDATE notices SET title = $2, content = $3, content_format = 'text' WHERE id = $1", [
      toId(noticeId), title, content,
    ]);
  }
  redirect("/admin/notices");
}

export async function deleteNotice(noticeId: number): Promise<Result> {
  await requireAdmin();
  await query("DELETE FROM notices WHERE id = $1", [toId(noticeId)]);
  redirect("/admin/notices");
}

/** 관리자 계정은 회원 관리에서 바꿀 수 없습니다. */
export async function setMemberSuspended(memberId: number, suspended: boolean): Promise<Result> {
  await requireAdmin();
  const target = toId(memberId);
  const rows = await query(
    `UPDATE members SET status = $2 WHERE id = $1 AND role = 'member' AND status <> 'withdrawn' RETURNING id`,
    [target, suspended === true ? "suspended" : "active"]
  );
  if (rows.length === 0) return { ok: false, error: "변경할 수 없는 회원입니다." };
  if (suspended === true) await query("DELETE FROM sessions WHERE member_id = $1", [target]);
  refresh();
  return { ok: true, message: suspended === true ? "이용을 정지했습니다." : "이용 정지를 풀었습니다." };
}

export async function withdrawMember(memberId: number): Promise<Result> {
  await requireAdmin();
  const target = toId(memberId);
  // 같은 아이디로 다시 가입하지 못하도록 아이디만 남기고 개인정보를 지웁니다.
  const rows = await query(
    `UPDATE members SET status = 'withdrawn', password_hash = NULL, name = '', nickname = '',
            phone = '', email = '', mailing = false, profile_open = false
     WHERE id = $1 AND role = 'member' AND status <> 'withdrawn' RETURNING id`,
    [target]
  );
  if (rows.length === 0) return { ok: false, error: "탈퇴 처리할 수 없는 회원입니다." };
  await query("DELETE FROM sessions WHERE member_id = $1", [target]);
  refresh();
  return { ok: true, message: "탈퇴 처리하고 개인정보를 삭제했습니다." };
}

export async function resetMemberPassword(memberId: number): Promise<Result> {
  await requireAdmin();
  const target = toId(memberId);
  const letters = "abcdefghjkmnpqrstuvwxyz23456789"; // 헷갈리는 글자(i, l, o, 0, 1) 제외
  const temporary = Array.from({ length: 12 }, () => letters[randomInt(letters.length)]).join("");
  const rows = await query(
    `UPDATE members SET password_hash = $2, password_scheme = 'bcrypt'
     WHERE id = $1 AND role = 'member' AND status <> 'withdrawn' RETURNING id`,
    [target, await hashPassword(temporary)]
  );
  if (rows.length === 0) return { ok: false, error: "변경할 수 없는 회원입니다." };
  await query("DELETE FROM sessions WHERE member_id = $1", [target]);
  return { ok: true, message: `임시 비밀번호: ${temporary} (지금만 표시됩니다. 회원에게 직접 전달해 주세요.)` };
}

export async function changeAdminPassword(current: string, next: string): Promise<Result> {
  const admin = await requireAdmin();
  const currentRaw = typeof current === "string" ? current.slice(0, 200) : "";
  const nextRaw = typeof next === "string" ? next : "";
  const [row] = await query<{ password_hash: string | null; password_scheme: PasswordScheme }>(
    "SELECT password_hash, password_scheme FROM members WHERE id = $1",
    [admin.id]
  );
  if (!(await verifyPassword(currentRaw, row.password_hash, row.password_scheme))) {
    return { ok: false, error: "현재 비밀번호가 올바르지 않습니다." };
  }
  const invalid = passwordError(nextRaw);
  if (invalid) return { ok: false, error: invalid };
  await query("UPDATE members SET password_hash = $2, password_scheme = 'bcrypt' WHERE id = $1", [
    admin.id, await hashPassword(nextRaw),
  ]);
  // 다른 기기의 로그인은 모두 끊고 이 기기만 다시 로그인시킵니다.
  await query("DELETE FROM sessions WHERE member_id = $1", [admin.id]);
  await createSession(admin.id, "admin");
  return { ok: true, message: "비밀번호를 변경했습니다. 다른 기기에서는 로그아웃됩니다." };
}
