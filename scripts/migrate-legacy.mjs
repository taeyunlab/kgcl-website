// 그누보드(MySQL) 덤프 → PostgreSQL 이전
// 사용법: DATABASE_URL=... node scripts/migrate-legacy.mjs <덤프 파일>
// 한 트랜잭션으로 처리하므로 실패하면 아무것도 저장되지 않습니다.
import { readFile } from "node:fs/promises";
import bcrypt from "bcryptjs";
import pg from "pg";
import { readDump } from "./legacy-dump.mjs";

// 이 시각 이후의 온라인문의 61,724건은 검토 결과 모두 스팸이라 이전하지 않습니다.
const INQUIRY_CUTOFF = "2022-01-01 00:00:00";

// 글은 없지만 스팸 계정과 같은 특징(가입 폼에 없는 휴대전화 값)이 있어 제외하기로 한 회원
const EXCLUDED_MEMBERS = new Set(["qlugjt7", "pgskuv8"]);

const dumpPath = process.argv[2];
if (!dumpPath || !process.env.DATABASE_URL) {
  console.error("사용법: DATABASE_URL=... node scripts/migrate-legacy.mjs <덤프 파일>");
  process.exit(1);
}

const kst = (value) => (!value || value.startsWith("0000") ? null : `${value}+09:00`);
const format = (option) => (/html/.test(option) ? "html" : "text");

// 기존 비밀번호는 MySQL PASSWORD() 값(*SHA1(SHA1(pw)))입니다. 약한 방식이라 bcrypt로 한 번 더 감쌉니다.
async function wrapPassword(legacy, cost) {
  if (!legacy) return null;
  if (!/^\*[0-9A-F]{40}$/.test(legacy)) throw new Error("알 수 없는 비밀번호 형식입니다.");
  return bcrypt.hash(legacy, cost);
}

const members = [];
const posts = [];
const notices = [];
const visits = [];
const visitLogs = { id: [], ip: [], at: [], referer: [], agent: [] };
const spamAuthors = new Set();
let spamCount = 0;

await readDump(dumpPath, {
  g5_member: (r) => members.push(r),
  g5_write_sub0501: (r) => notices.push(r),
  g5_visit_sum: (r) => visits.push(r),
  g5_visit: (r) => {
    visitLogs.id.push(r.vi_id);
    visitLogs.ip.push(r.vi_ip);
    visitLogs.at.push(kst(`${r.vi_date} ${r.vi_time}`));
    visitLogs.referer.push(r.vi_referer);
    visitLogs.agent.push(r.vi_agent);
  },
  g5_write_sub0502: (r) => {
    if (r.wr_datetime < INQUIRY_CUTOFF) {
      posts.push(r);
    } else {
      spamCount += 1;
      if (r.mb_id) spamAuthors.add(r.mb_id);
    }
  },
});

const isAdmin = (m) => Number(m.mb_level) >= 10;
const kept = members.filter((m) => isAdmin(m) || !(spamAuthors.has(m.mb_id) || EXCLUDED_MEMBERS.has(m.mb_id)));

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  await client.query("BEGIN");
  await client.query(await readFile(new URL("../db/schema.sql", import.meta.url), "utf8"));

  const { rows } = await client.query(
    `SELECT EXISTS (SELECT 1 FROM members) OR EXISTS (SELECT 1 FROM inquiries)
         OR EXISTS (SELECT 1 FROM notices) OR EXISTS (SELECT 1 FROM visit_daily)
         OR EXISTS (SELECT 1 FROM visits) AS used`,
  );
  if (rows[0].used) throw new Error("이미 데이터가 있어 중단했습니다. 빈 DB에서만 실행할 수 있습니다.");

  const memberIds = new Map();
  for (const m of kept) {
    // 그누보드는 회원을 지우면 행은 남기고 비밀번호를 비웁니다.
    const withdrawn = Boolean(m.mb_leave_date) || !m.mb_password;
    const result = await client.query(
      `INSERT INTO members (id, username, password_hash, password_scheme, name, nickname, phone,
                            email, role, status, created_at, last_login_at, mailing, profile_open)
       VALUES ($1,$2,$3,'mysql_bcrypt',$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING id`,
      [
        m.mb_no, m.mb_id, await wrapPassword(m.mb_password, 12), m.mb_name, m.mb_nick,
        m.mb_hp || m.mb_tel, m.mb_email, isAdmin(m) ? "admin" : "member",
        withdrawn ? "withdrawn" : "active", kst(m.mb_datetime), kst(m.mb_today_login),
        Number(m.mb_mailling) === 1, Number(m.mb_open) === 1,
      ],
    );
    memberIds.set(m.mb_id, result.rows[0].id);
  }

  // 같은 wr_num을 가진 글이 한 묶음이고, wr_reply가 비어 있으면 원글입니다.
  const roots = new Map(posts.filter((p) => !p.wr_reply).map((p) => [p.wr_num, p.wr_id]));
  posts.sort((a, b) => Number(Boolean(a.wr_reply)) - Number(Boolean(b.wr_reply)) || a.wr_id - b.wr_id);
  for (const p of posts) {
    const parent = p.wr_reply ? roots.get(p.wr_num) : null;
    if (parent === undefined) throw new Error(`답변 ${p.wr_id}번의 원글이 없습니다.`);
    await client.query(
      `INSERT INTO inquiries (id, parent_id, member_id, title, content, content_format, is_secret,
                              author_name, email, password_hash, password_scheme, views, ip, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'mysql_bcrypt',$11,$12,$13)`,
      [
        p.wr_id, parent, memberIds.get(p.mb_id) ?? null, p.wr_subject, p.wr_content,
        format(p.wr_option), /secret/.test(p.wr_option), p.wr_name, p.wr_email,
        await wrapPassword(p.wr_password, 10), p.wr_hit, p.wr_ip, kst(p.wr_datetime),
      ],
    );
  }

  for (const n of notices) {
    await client.query(
      `INSERT INTO notices (id, title, content, content_format, author_name, views, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [n.wr_id, n.wr_subject, n.wr_content, format(n.wr_option), n.wr_name, n.wr_hit, kst(n.wr_datetime)],
    );
  }

  await client.query(
    `INSERT INTO visit_daily (visit_date, visit_count)
     SELECT * FROM unnest($1::date[], $2::integer[])`,
    [visits.map((v) => v.vs_date), visits.map((v) => v.vs_count)],
  );

  const BATCH = 20000;
  for (let i = 0; i < visitLogs.id.length; i += BATCH) {
    await client.query(
      `INSERT INTO visits (id, ip, visited_at, referer, user_agent)
       SELECT * FROM unnest($1::integer[], $2::text[], $3::timestamptz[], $4::text[], $5::text[])`,
      Object.values(visitLogs).map((column) => column.slice(i, i + BATCH)),
    );
  }

  // 다음에 새로 쓰는 글이 이전한 번호와 겹치지 않게 합니다.
  for (const table of ["members", "inquiries", "notices", "visits"]) {
    await client.query(
      `SELECT setval(pg_get_serial_sequence('${table}', 'id'), (SELECT COALESCE(max(id), 0) + 1 FROM ${table}), false)`,
    );
  }
  await client.query("COMMIT");

  console.log(`회원      ${kept.length}명 이전, 스팸 계정 ${members.length - kept.length}명 제외`);
  console.log(`온라인문의 ${posts.length}건 이전, 스팸 ${spamCount}건 제외`);
  console.log(`공지      ${notices.length}건 이전`);
  console.log(`방문자 수  ${visits.length}일치 이전`);
  console.log(`접속 기록  ${visitLogs.id.length}건 이전`);
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  await client.end();
}
