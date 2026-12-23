"use server";

import { getThreadRows, toPosts, type InquiryPost } from "@/data/inquiries";
import { query } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";
import { clientIp, id as toId, isLimited, recordEvent, text } from "@/lib/request";
import { getSessionMember } from "@/lib/session";
import { TURNSTILE_ERROR, verifyTurnstile } from "@/lib/turnstile";

export interface InquiryInput {
  /** 회원용 폼에서 보냈는지. 이때 작성자 정보는 회원 정보에서 가져옵니다. */
  asMember: boolean;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  consent: boolean;
  isSecret: boolean;
  password: string;
  website: string;
  /** 비회원만 확인합니다. 회원은 가입할 때 확인했습니다. */
  turnstileToken: string;
}

type Result<T> = ({ ok: true } & T) | { ok: false; error: string };

export async function createInquiry(input: InquiryInput): Promise<Result<{ id: number }>> {
  const fail = (error: string) => ({ ok: false as const, error });

  if (text(input?.website, 10)) return fail("문의를 접수하지 못했습니다.");
  const member = input?.asMember === true ? await getSessionMember() : null;
  if (input?.asMember === true && !member) {
    return fail("로그인이 만료되었습니다. 다시 로그인해 주세요.");
  }
  const name = member ? member.nickname || member.name : text(input?.name, 50);
  const phone = member ? member.phone : text(input?.phone, 30);
  const email = member ? member.email : text(input?.email, 200);
  const subject = text(input?.subject, 200);
  const message = text(input?.message, 10000);
  const password = typeof input?.password === "string" ? input.password : "";

  if (!member) {
    if (!name) return fail("담당자 성함을 입력해 주세요.");
    if (!phone) return fail("연락처를 입력해 주세요.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("올바른 이메일 주소를 입력해 주세요.");
    if (password.length < 4 || Buffer.byteLength(password) > 72) {
      return fail("글 비밀번호를 4자 이상 입력해 주세요.");
    }
    if (input?.consent !== true) return fail("개인정보 수집 및 이용에 동의해 주세요.");
  }
  if (!subject) return fail("문의 제목을 입력해 주세요.");
  if (message.length < 5) return fail("문의 내용을 5자 이상 입력해 주세요.");

  const ip = await clientIp();
  if ((await isLimited("inquiry", ip, 3, 10)) || (await isLimited("inquiry", ip, 10, 1440))) {
    return fail("짧은 시간에 문의를 너무 많이 작성했습니다. 잠시 뒤에 다시 시도해 주세요.");
  }
  if (!member && !(await verifyTurnstile(input.turnstileToken))) return fail(TURNSTILE_ERROR);
  await recordEvent("inquiry", ip);

  const [created] = await query<{ id: number }>(
    `INSERT INTO inquiries (member_id, title, content, is_secret, author_name,
                            phone, email, password_hash, ip)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`,
    [
      member?.id ?? null, subject, message, input.isSecret === true, name,
      phone, email, member ? null : await hashPassword(password), ip,
    ]
  );
  return { ok: true, id: created.id };
}

/** 글 비밀번호가 맞으면 비밀글과 그 답변의 내용을 돌려줍니다. */
export async function unlockInquiry(
  inquiryId: number,
  password: string
): Promise<Result<{ posts: InquiryPost[] }>> {
  const ip = await clientIp();
  if (await isLimited("unlock", ip, 10, 15)) {
    return { ok: false, error: "시도가 너무 많습니다. 15분 뒤에 다시 시도해 주세요." };
  }
  const rows = await getThreadRows(toId(inquiryId));
  const root = rows[0];
  const raw = typeof password === "string" ? password.slice(0, 200) : "";
  if (!root || !(await verifyPassword(raw, root.password_hash, root.password_scheme))) {
    await recordEvent("unlock", ip);
    return { ok: false, error: "비밀번호가 올바르지 않습니다." };
  }
  return { ok: true, posts: toPosts(rows, true) };
}
